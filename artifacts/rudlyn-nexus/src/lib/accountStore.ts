import { useEffect, useState } from "react";
import type { AdminRole } from "@/lib/auth";

const KEY = "rudlyn:dynamic-accounts";

export type DynEmployee = {
  email: string;
  password: string;
  name: string;
  initials: string;
  org: string;
  empId: string;
  designation: string;
  level: string;
  client: string;
  location: string;
  ctc: string;
  status: "Active" | "Onboarding" | "On Leave" | "Notice";
  createdAt: string;
};

export type DynClient = {
  email: string;
  password: string;
  name: string;
  initials: string;
  org: string;
  designation: string;
  clientCode: string;
  csm: string;
  phase: "Sourcing" | "Onboarding" | "Integration" | "Operations" | "Development" | "Performance";
  createdAt: string;
};

export type DynAdmin = {
  email: string;
  password: string;
  name: string;
  initials: string;
  org: string;
  empId: string;
  designation: string;
  adminRole: AdminRole;
  createdAt: string;
};

export interface AccountStore {
  employees: DynEmployee[];
  clients: DynClient[];
  admins: DynAdmin[];
}

const EMPTY: AccountStore = { employees: [], clients: [], admins: [] };

const listeners = new Set<() => void>();

function read(): AccountStore {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<AccountStore>;
    return {
      employees: Array.isArray(parsed.employees) ? parsed.employees : [],
      clients:   Array.isArray(parsed.clients)   ? parsed.clients   : [],
      admins:    Array.isArray(parsed.admins)    ? parsed.admins    : [],
    };
  } catch {
    return EMPTY;
  }
}

function write(s: AccountStore) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
  listeners.forEach(fn => fn());
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function getStore(): AccountStore { return read(); }

const API = `${import.meta.env.BASE_URL}api`;

/** Create the real login account on the server (admin session required). */
async function registerOnServer(payload: {
  email: string; password: string; role: "employee" | "client" | "admin";
  adminRole?: AdminRole; name: string; org: string;
  empId?: string; designation?: string; clientCode?: string;
  level?: string; client?: string; location?: string; status?: string;
}): Promise<void> {
  const res = await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? "Could not create the login account on the server.");
  }
}

export async function addEmployee(e: DynEmployee): Promise<void> {
  const s = read();
  if (s.employees.some(x => x.email === e.email)) {
    throw new Error(`An employee with ${e.email} already exists.`);
  }
  await registerOnServer({
    email: e.email, password: e.password, role: "employee",
    name: e.name, org: e.org, empId: e.empId, designation: e.designation,
    level: e.level, client: e.client, location: e.location, status: e.status,
  });
  s.employees = [{ ...e, password: "" }, ...s.employees];
  write(s);
}
export async function addClient(c: DynClient): Promise<void> {
  const s = read();
  if (s.clients.some(x => x.email === c.email)) {
    throw new Error(`A client contact with ${c.email} already exists.`);
  }
  await registerOnServer({
    email: c.email, password: c.password, role: "client",
    name: c.name, org: c.org, designation: c.designation, clientCode: c.clientCode,
  });
  s.clients = [{ ...c, password: "" }, ...s.clients];
  write(s);
}
export async function addAdmin(a: DynAdmin): Promise<void> {
  const s = read();
  if (s.admins.some(x => x.email === a.email)) {
    throw new Error(`An admin with ${a.email} already exists.`);
  }
  await registerOnServer({
    email: a.email, password: a.password, role: "admin", adminRole: a.adminRole,
    name: a.name, org: a.org, empId: a.empId, designation: a.designation,
  });
  s.admins = [{ ...a, password: "" }, ...s.admins];
  write(s);
}

/** Auth-side lookups: return the raw record (including password) if the email matches. */
export function lookupEmployee(email: string): DynEmployee | undefined {
  return read().employees.find(x => x.email === email);
}
export function lookupClient(email: string): DynClient | undefined {
  return read().clients.find(x => x.email === email);
}
export function lookupAdmin(email: string): DynAdmin | undefined {
  return read().admins.find(x => x.email === email);
}

export function useAccountStore(): AccountStore {
  const [state, setState] = useState<AccountStore>(() => read());
  useEffect(() => subscribe(() => setState(read())), []);
  return state;
}

export function makeInitials(name: string): string {
  return name.trim().split(/\s+/).map(p => p[0] ?? "").join("").slice(0, 2).toUpperCase() || "??";
}

const PW_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
const PW_SYMS  = "!@#$%&*";

/** Generate a friendly-but-strong demo password — 12 chars, alpha-num + 1 symbol. */
export function generatePassword(): string {
  let out = "";
  const arr = new Uint32Array(11);
  crypto.getRandomValues(arr);
  for (let i = 0; i < 11; i++) out += PW_CHARS[arr[i] % PW_CHARS.length];
  const symIdx = new Uint32Array(1);
  crypto.getRandomValues(symIdx);
  const insertAt = (symIdx[0] % 10) + 1;
  return out.slice(0, insertAt) + PW_SYMS[symIdx[0] % PW_SYMS.length] + out.slice(insertAt);
}
