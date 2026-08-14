import type { Request, Response, NextFunction, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";

const SESSION_COOKIE = "nexus_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET must be set");
  }
  return secret;
}

export type Role = "employee" | "client" | "admin";
export type AdminRole = "full_admin" | "recruiter" | "hr" | "finance";

export interface SessionUser {
  userId: number;
  email: string;
  role: Role;
  adminRole?: AdminRole | null;
  name: string;
  initials: string;
  org: string;
  empId?: string | null;
  designation?: string | null;
  clientCode?: string | null;
  employeeId?: number | null;
  /** Session version — bumped server-side to revoke all outstanding tokens. */
  sv?: number;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

export function issueSessionCookie(res: Response, user: SessionUser): void {
  const token = jwt.sign(user as unknown as Record<string, unknown>, getSecret(), {
    expiresIn: SESSION_TTL_SECONDS,
  });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS * 1000,
    path: "/",
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

function readSession(req: Request): SessionUser | null {
  const token = (req.cookies as Record<string, string> | undefined)?.[SESSION_COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, getSecret());
    if (typeof payload !== "object" || payload === null) return null;
    const p = payload as Record<string, unknown>;
    if (typeof p.email !== "string" || typeof p.role !== "string") return null;
    return p as unknown as SessionUser;
  } catch {
    return null;
  }
}

/**
 * Requires a valid session. Attaches req.user.
 * Verifies against the database that the account is still active and the
 * token's session version is current (revoked on password change / disable).
 */
export const requireAuth: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
  const user = readSession(req);
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  try {
    const [row] = await db
      .select({ active: usersTable.active, sessionVersion: usersTable.sessionVersion })
      .from(usersTable)
      .where(eq(usersTable.id, user.userId));
    if (!row || !row.active || (user.sv ?? 0) !== row.sessionVersion) {
      clearSessionCookie(res);
      res.status(401).json({ error: "Session expired. Please sign in again." });
      return;
    }
  } catch (err) {
    req.log?.error({ err }, "Session validation failed");
    res.status(500).json({ error: "Internal server error" });
    return;
  }
  req.user = user;
  next();
};

/** Requires a valid session with one of the given roles. Use after requireAuth or standalone. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user ?? readSession(req);
    if (!user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    if (!roles.includes(user.role)) {
      res.status(403).json({ error: "Insufficient permissions" });
      return;
    }
    req.user = user;
    next();
  };
}

/**
 * Resolve the employee id to scope data queries by.
 * Employees are always scoped to their own linked record (-1 = matches
 * nothing if unlinked — never another employee's data). Admins may pass
 * ?employeeId= to inspect a specific employee, defaulting to 1 (demo data).
 */
export function scopedEmployeeId(req: Request): number {
  const user = req.user;
  if (user?.role === "admin") {
    const q = Number((req.query as Record<string, unknown>)?.employeeId);
    if (Number.isInteger(q) && q > 0) return q;
    return 1;
  }
  if (user?.role === "employee" && user.employeeId) return user.employeeId;
  return -1;
}
