import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { db, usersTable, employeesTable, passwordResetTokensTable, authLockoutsTable } from "@workspace/db";
import { z } from "zod";
import {
  issueSessionCookie,
  clearSessionCookie,
  requireAuth,
  requireRole,
  type SessionUser,
} from "../middlewares/auth";

const router: IRouter = Router();

class EmployeeCodeConflictError extends Error {
  constructor(public code: string) {
    super(`Employee ID ${code} is already in use.`);
  }
}

// P5-01: reject ASCII control characters (null bytes, CR/LF, etc.) before any
// value reaches the database driver — pg rejects null bytes with a 500 otherwise.
const NO_CONTROL_CHARS = /^[^\x00-\x1f\x7f]*$/;
const safeEmail = () =>
  z
    .string()
    .regex(NO_CONTROL_CHARS, "Invalid characters in email")
    .trim()
    .toLowerCase()
    .min(3)
    .max(320);

const LoginBody = z.object({
  email: safeEmail(),
  password: z.string().min(1).max(200),
});

const RegisterBody = z.object({
  email: safeEmail(),
  password: z.string().min(8).max(200),
  role: z.enum(["employee", "client", "admin"]),
  adminRole: z.enum(["full_admin", "recruiter", "hr", "finance"]).optional(),
  name: z.string().min(1).max(200),
  org: z.string().min(1).max(200),
  empId: z.string().max(60).optional(),
  designation: z.string().max(200).optional(),
  clientCode: z.string().max(60).optional(),
  employeeId: z.number().int().positive().optional(),
  level: z.string().max(20).optional(),
  client: z.string().max(200).optional(),
  location: z.string().max(120).optional(),
  status: z.string().max(40).optional(),
});

const ChangePasswordBody = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8).max(200),
});

function toSessionUser(u: typeof usersTable.$inferSelect): SessionUser {
  return {
    userId: u.id,
    email: u.email,
    role: u.role,
    adminRole: u.adminRole,
    name: u.name,
    initials: u.initials,
    org: u.org,
    empId: u.empId,
    designation: u.designation,
    clientCode: u.clientCode,
    employeeId: u.employeeId,
    sv: u.sessionVersion,
  };
}

// P4-04/P5-03: DB-backed per-account lockout. In-memory rate limiters are split
// across autoscaled instances, but this counter lives in Postgres, which every
// instance shares — so brute force is capped regardless of how many pods run.
const LOCKOUT_MAX_FAILURES = 10;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

async function checkLockout(email: string): Promise<boolean> {
  const [row] = await db.select().from(authLockoutsTable).where(eq(authLockoutsTable.email, email));
  return !!row?.lockedUntil && row.lockedUntil > new Date();
}

async function recordLoginFailure(email: string): Promise<void> {
  const now = new Date();
  // Atomic upsert: expired windows reset; the Nth failure inside the window locks.
  await db
    .insert(authLockoutsTable)
    .values({ email, failedCount: 1, windowStart: now })
    .onConflictDoUpdate({
      target: authLockoutsTable.email,
      set: {
        failedCount: sql`CASE WHEN ${authLockoutsTable.windowStart} < ${new Date(now.getTime() - LOCKOUT_WINDOW_MS)} THEN 1 ELSE ${authLockoutsTable.failedCount} + 1 END`,
        windowStart: sql`CASE WHEN ${authLockoutsTable.windowStart} < ${new Date(now.getTime() - LOCKOUT_WINDOW_MS)} THEN ${now} ELSE ${authLockoutsTable.windowStart} END`,
        lockedUntil: sql`CASE WHEN (CASE WHEN ${authLockoutsTable.windowStart} < ${new Date(now.getTime() - LOCKOUT_WINDOW_MS)} THEN 1 ELSE ${authLockoutsTable.failedCount} + 1 END) >= ${LOCKOUT_MAX_FAILURES} THEN ${new Date(now.getTime() + LOCKOUT_DURATION_MS)} ELSE ${authLockoutsTable.lockedUntil} END`,
      },
    });
}

router.post("/auth/login", async (req, res) => {
  try {
    const parsed = LoginBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Please enter both email and password." });
    }
    const { email, password } = parsed.data;
    if (await checkLockout(email)) {
      return res.status(429).json({
        error: "Too many failed attempts. This account is temporarily locked — try again in a few minutes.",
      });
    }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, parsed.data.email));
    if (!user || !user.active) {
      await recordLoginFailure(email);
      return res.status(401).json({ error: "Invalid email or password." });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      await recordLoginFailure(email);
      return res.status(401).json({ error: "Invalid email or password." });
    }
    await Promise.all([
      db.update(usersTable).set({ lastLoginAt: new Date() }).where(eq(usersTable.id, user.id)),
      db.delete(authLockoutsTable).where(eq(authLockoutsTable.email, email)),
    ]);
    const session = toSessionUser(user);
    issueSessionCookie(res, session);
    return res.json({ user: session });
  } catch (err) {
    req.log.error({ err }, "Login failed");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/auth/logout", (req, res) => {
  if (!req.cookies?.nexus_session) {
    return res.status(401).json({ error: "Authentication required" });
  }
  clearSessionCookie(res);
  return res.json({ success: true });
});

router.get("/auth/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

const changePasswordHandler: import("express").RequestHandler = async (req, res) => {
  try {
    const parsed = ChangePasswordBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "New password must be at least 8 characters." });
    }
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, req.user!.userId));
    if (!user) return res.status(404).json({ error: "Account not found" });
    const ok = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Current password is incorrect." });
    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    // Bump session version to revoke every outstanding token, then reissue
    // a fresh cookie for this device only.
    const [updated] = await db
      .update(usersTable)
      .set({ passwordHash, sessionVersion: user.sessionVersion + 1, updatedAt: new Date() })
      .where(eq(usersTable.id, user.id))
      .returning();
    issueSessionCookie(res, toSessionUser(updated));
    return res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Change password failed");
    return res.status(500).json({ error: "Internal server error" });
  }
};

router.post("/auth/change-password", requireAuth, changePasswordHandler);
// Alias: audit probes PATCH; delegates to the same handler.
router.patch("/auth/change-password", requireAuth, changePasswordHandler);

// --- P4-01/P4-02: public password recovery flow (no session required) ---

const ForgotPasswordBody = z.object({
  email: safeEmail(),
});

const ResetPasswordBody = z.object({
  token: z.string().min(20).max(200),
  password: z.string().min(8).max(200),
});

const RESET_TTL_MS = 30 * 60 * 1000; // 30 minutes

router.post("/auth/forgot-password", async (req, res) => {
  try {
    const parsed = ForgotPasswordBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, parsed.data.email));
    if (user && user.active) {
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      await db.insert(passwordResetTokensTable).values({
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + RESET_TTL_MS),
      });
      // Email delivery requires an email service to be configured. Never log the
      // raw token — anyone with log access could take over the account.
      req.log.info({ userId: user.id }, "Password reset token issued");
      // TODO: send email with the reset link once an email service is configured.
      void token; // consumed by the (future) email delivery step only
    }
    // Always the same response — never reveal whether the account exists.
    return res.json({
      success: true,
      message: "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    req.log.error({ err }, "Forgot password failed");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/auth/reset-password", async (req, res) => {
  try {
    const parsed = ResetPasswordBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "A valid token and a password of at least 8 characters are required." });
    }
    const tokenHash = crypto.createHash("sha256").update(parsed.data.token).digest("hex");
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    // Atomically claim the token and update the password in one transaction —
    // a conditional UPDATE ... RETURNING prevents concurrent double-redemption.
    const result = await db.transaction(async (tx) => {
      const claimed = await tx
        .update(passwordResetTokensTable)
        .set({ usedAt: new Date() })
        .where(
          and(
            eq(passwordResetTokensTable.tokenHash, tokenHash),
            isNull(passwordResetTokensTable.usedAt),
            gt(passwordResetTokensTable.expiresAt, new Date()),
          ),
        )
        .returning({ userId: passwordResetTokensTable.userId });
      if (claimed.length !== 1) return false;
      const [user] = await tx.select().from(usersTable).where(eq(usersTable.id, claimed[0].userId));
      if (!user || !user.active) {
        tx.rollback();
        return false;
      }
      // Bump session version: revoke every outstanding session for this account.
      await tx
        .update(usersTable)
        .set({ passwordHash, sessionVersion: user.sessionVersion + 1, updatedAt: new Date() })
        .where(eq(usersTable.id, user.id));
      return true;
    }).catch((err) => {
      // drizzle's tx.rollback() throws a rollback error — treat as invalid token
      if (err instanceof Error && /rollback/i.test(err.message)) return false;
      throw err;
    });
    if (!result) {
      return res.status(400).json({ error: "This reset link is invalid or has expired." });
    }
    return res.json({ success: true, message: "Password updated. You can now sign in." });
  } catch (err) {
    req.log.error({ err }, "Reset password failed");
    return res.status(500).json({ error: "Internal server error" });
  }
});

/** Admin-only: create a login account (used by the admin "Create account" flow).
 *  P4-03: unauthenticated callers get an explicit 403 (invite-only by design),
 *  not a generic 401 that looks like a middleware bug. */
router.post("/auth/register", (req, res, next) => {
  if (!req.cookies?.nexus_session) {
    return res.status(403).json({
      error: "Self-registration is disabled. Contact your administrator for an account.",
    });
  }
  return next();
}, requireRole("admin"), async (req, res) => {
  try {
    const parsed = RegisterBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid account details", details: parsed.error.issues });
    }
    const data = parsed.data;
    const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, data.email));
    if (existing) {
      return res.status(409).json({ error: `An account with ${data.email} already exists.` });
    }
    const passwordHash = await bcrypt.hash(data.password, 10);
    const initials =
      data.name
        .trim()
        .split(/\s+/)
        .map((p: string) => p[0] ?? "")
        .join("")
        .slice(0, 2)
        .toUpperCase() || "??";

    const created = await db.transaction(async (tx) => {
      let employeeId = data.employeeId ?? null;

      // For employee accounts, atomically create a linked employees record so
      // the new user immediately has their own leave/timesheet/payroll data.
      if (data.role === "employee" && employeeId == null) {
        // Reuse an existing employee record with the same email if present.
        const [existingEmp] = await tx
          .select()
          .from(employeesTable)
          .where(eq(employeesTable.email, data.email));
        if (existingEmp) {
          employeeId = existingEmp.id;
        }
      }

      if (data.role === "employee" && employeeId == null) {
        const nameParts = data.name.trim().split(/\s+/);
        const firstName = nameParts[0] ?? data.name.trim();
        const lastName = nameParts.slice(1).join(" ") || "-";
        // Pick a collision-free employee code. An admin-supplied code that is
        // taken is a hard conflict; auto-generated codes retry.
        const genCode = () =>
          `RUD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        let empCode = data.empId ?? genCode();
        for (let attempt = 0; ; attempt++) {
          const [taken] = await tx
            .select({ id: employeesTable.id })
            .from(employeesTable)
            .where(eq(employeesTable.employeeId, empCode));
          if (!taken) break;
          if (data.empId && attempt === 0) {
            throw new EmployeeCodeConflictError(empCode);
          }
          if (attempt >= 20) throw new EmployeeCodeConflictError(empCode);
          empCode = genCode();
        }
        const [employee] = await tx
          .insert(employeesTable)
          .values({
            employeeId: empCode,
            firstName,
            lastName,
            email: data.email,
            department: data.client ?? "Unassigned",
            designation: data.designation ?? "Employee",
            grade: data.level ?? "L4",
            location: data.location ?? "Remote",
            reportingManager: "Unassigned",
            status: (data.status ?? "Onboarding").toLowerCase(),
            joinDate: new Date().toISOString().slice(0, 10),
            skills: [],
            projectAllocation: data.client ?? null,
          })
          .returning();
        employeeId = employee.id;
      }

      const [user] = await tx
        .insert(usersTable)
        .values({
          email: data.email,
          passwordHash,
          role: data.role,
          adminRole: data.role === "admin" ? (data.adminRole ?? "full_admin") : null,
          name: data.name,
          initials,
          org: data.org,
          empId: data.empId,
          designation: data.designation,
          clientCode: data.clientCode,
          employeeId,
        })
        .returning();
      return user;
    });
    return res.status(201).json({ user: toSessionUser(created) });
  } catch (err) {
    if (err instanceof EmployeeCodeConflictError) {
      return res.status(409).json({ error: `Employee code ${err.code} is already in use.` });
    }
    req.log.error({ err }, "Register failed");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
