import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

// Running behind the Replit shared proxy
app.set("trust proxy", 1);

// SEC-09: security headers
// P4-05: hsts disabled — the fronting CDN owns HSTS (avoids duplicate conflicting headers).
// P4-07: style-src hardened — API serves JSON only, no inline styles needed.
app.use(
  helmet({
    hsts: false,
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "style-src": ["'self'"],
      },
    },
  }),
);
// Permissions-Policy hardening (not set by helmet)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  next();
});

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// SEC-08: restrict CORS to our own domains only (same-origin requests are unaffected)
const allowedOrigins = new Set<string>();
for (const domain of (process.env.REPLIT_DOMAINS ?? "").split(",")) {
  const d = domain.trim();
  if (d) allowedOrigins.add(`https://${d}`);
}
if (process.env.REPLIT_DEV_DOMAIN) {
  allowedOrigins.add(`https://${process.env.REPLIT_DEV_DOMAIN}`);
}
app.use(
  cors({
    origin(origin, callback) {
      // Same-origin / server-to-server requests have no Origin header
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// P5-01 (defense in depth): reject any parsed body containing null bytes before it
// can reach the Postgres driver, which throws (→ 500) on \u0000 in text columns.
function containsNullByte(value: unknown): boolean {
  if (typeof value === "string") return value.includes("\u0000");
  if (Array.isArray(value)) return value.some(containsNullByte);
  if (value && typeof value === "object") return Object.values(value).some(containsNullByte);
  return false;
}
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.body && containsNullByte(req.body)) {
    res.status(400).json({ error: "Request contains invalid characters." });
    return;
  }
  next();
});

// SEC-07: rate limiting — stricter on auth, general limit on the rest of the API
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please try again in a minute." },
});
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please slow down." },
});
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/change-password", authLimiter);
app.use("/api/auth/forgot-password", authLimiter);
app.use("/api/auth/reset-password", authLimiter);
app.use("/api", apiLimiter);

app.use("/api", router);

// 404 for unknown API routes
app.use("/api", (_req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

// SEC-06: global error handler — never leak stack traces
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  req.log?.error({ err }, "Unhandled error");
  if (res.headersSent) return;
  // P5-01: honor client-error statuses from body parsers (e.g. malformed JSON,
  // bad control characters) instead of masking them as 500s.
  const status =
    err && typeof err === "object" && "statusCode" in err && typeof err.statusCode === "number" && err.statusCode >= 400 && err.statusCode < 500
      ? err.statusCode
      : 500;
  res.status(status).json({ error: status === 500 ? "Internal server error" : "Invalid request." });
});

export default app;
