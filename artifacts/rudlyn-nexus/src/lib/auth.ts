import { createContext, useContext } from "react";

export type Role = "employee" | "client" | "admin";
export type AdminRole = "full_admin" | "recruiter" | "hr" | "finance";

export interface Session {
  role: Role;
  email: string;
  name: string;
  initials: string;
  org: string;
  empId?: string;
  designation?: string;
  clientCode?: string;
  clientLogo?: string;
  adminRole?: AdminRole;
}

export const AUTH_STORAGE_KEY = "rudlyn:auth";
export const AUTH_API = `${import.meta.env.BASE_URL}api`;

export interface AuthCtx {
  session: Session | null;
  signIn: (email: string, password: string) => Promise<{ ok: true; session: Session } | { ok: false; error: string }>;
  signOut: () => void;
}

export const AuthContext = createContext<AuthCtx | null>(null);

export interface ServerUser {
  role: Role;
  email: string;
  name: string;
  initials: string;
  org: string;
  empId?: string | null;
  designation?: string | null;
  clientCode?: string | null;
  adminRole?: AdminRole | null;
}

export function toSession(u: ServerUser): Session {
  return {
    role: u.role,
    email: u.email,
    name: u.name,
    initials: u.initials,
    org: u.org,
    empId: u.empId ?? undefined,
    designation: u.designation ?? undefined,
    clientCode: u.clientCode ?? undefined,
    adminRole: u.adminRole ?? undefined,
  };
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<Session>;
    const validRole = p && (p.role === "employee" || p.role === "client" || p.role === "admin");
    const hasCore = !!(p && typeof p.email === "string" && typeof p.name === "string"
      && typeof p.initials === "string" && typeof p.org === "string");
    if (validRole && hasCore) return p as Session;
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    try { localStorage.removeItem(AUTH_STORAGE_KEY); } catch {}
  }
  return null;
}

export function landingPathFor(s: Session): string {
  if (s.role === "admin") {
    switch (s.adminRole) {
      case "recruiter": return "/admin/recruitment";
      case "hr":        return "/admin/employees";
      case "finance":   return "/admin/payroll";
      case "full_admin":
      default:          return "/admin";
    }
  }
  if (s.role === "client") return "/client";
  return "/dashboard";
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

/** Permission map per admin sub-role. `*` means all sections. */
export const ADMIN_PERMS: Record<AdminRole, string[]> = {
  full_admin: ["*"],
  // "search" is a universal landing section — the results page itself is scoped
  // per sub-role (see AdminSearchResults), so every admin subtype may open it.
  recruiter:  ["search", "recruitment", "onboarding", "settings"],
  hr:         ["search", "employees", "onboarding", "performance", "leave", "timesheet", "policies", "compliance", "bank-accounts", "hr-promotions", "reimbursements", "helpdesk", "settings"],
  finance:    ["search", "billing", "payroll", "salaries", "invoices", "payment-methods", "payment-requests", "bank-accounts", "reimbursements", "settings"],
};

export function adminCan(session: Session | null, section: string): boolean {
  if (!session || session.role !== "admin" || !session.adminRole) return false;
  const perms = ADMIN_PERMS[session.adminRole];
  return perms.includes("*") || perms.includes(section);
}
