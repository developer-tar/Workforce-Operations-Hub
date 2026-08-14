import type { Request, Response, NextFunction, RequestHandler } from "express";
import { db, auditLogsTable } from "@workspace/db";

const MUTATING = new Set(["POST", "PATCH", "PUT", "DELETE"]);
const REDACT_KEYS = new Set(["password", "passwordHash", "newPassword", "currentPassword", "token"]);

function redact(body: unknown): unknown {
  if (!body || typeof body !== "object") return body;
  if (Array.isArray(body)) return body.map(redact);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body as Record<string, unknown>)) {
    out[k] = REDACT_KEYS.has(k) ? "[REDACTED]" : redact(v);
  }
  return out;
}

/** Records every mutating API request (SEC-12). Never blocks the response. */
export const auditLogger: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  if (!MUTATING.has(req.method)) {
    next();
    return;
  }
  res.on("finish", () => {
    const path = req.originalUrl.split("?")[0] ?? req.originalUrl;
    const segments = path.replace(/^\/api\//, "").split("/");
    const resourceType = segments[0] ?? null;
    const idSegment = segments.find((s) => /^\d+$/.test(s)) ?? null;
    db.insert(auditLogsTable)
      .values({
        actorEmail: req.user?.email ?? null,
        actorRole: req.user?.role ?? null,
        action: `${req.method} ${path}`,
        method: req.method,
        path,
        resourceType,
        resourceId: idSegment,
        statusCode: res.statusCode,
        payload: redact(req.body) as object,
        ip: req.ip ?? null,
      })
      .catch((err) => {
        req.log.error({ err }, "Failed to write audit log");
      });
  });
  next();
};
