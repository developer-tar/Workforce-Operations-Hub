import { useEffect, useState, ReactNode } from "react";
import {
  AuthContext,
  AUTH_API,
  AUTH_STORAGE_KEY,
  loadSession,
  toSession,
  type AuthCtx,
  type ServerUser,
  type Session,
} from "@/lib/auth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => loadSession());

  // Validate the server session cookie on load; a stale local session
  // without a valid cookie must not grant access.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${AUTH_API}/auth/me`, { credentials: "same-origin" });
        if (cancelled) return;
        if (res.ok) {
          const data = (await res.json()) as { user: ServerUser };
          const next = toSession(data.user);
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
          setSession(next);
        } else if (res.status === 401) {
          localStorage.removeItem(AUTH_STORAGE_KEY);
          setSession(null);
        }
      } catch {
        // Network hiccup: keep current state, guarded APIs will still 401.
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === AUTH_STORAGE_KEY) setSession(loadSession());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const signIn: AuthCtx["signIn"] = async (rawEmail, password) => {
    const email = rawEmail.trim().toLowerCase();
    if (!email || !password) return { ok: false, error: "Please enter both email and password." };
    try {
      const res = await fetch(`${AUTH_API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { user?: ServerUser; error?: string };
      if (!res.ok || !data.user) {
        return { ok: false, error: data.error ?? "Sign in failed. Please try again." };
      }
      const next = toSession(data.user);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
      setSession(next);
      return { ok: true, session: next };
    } catch {
      return { ok: false, error: "Could not reach the server. Please try again." };
    }
  };

  const signOut = () => {
    void fetch(`${AUTH_API}/auth/logout`, { method: "POST", credentials: "same-origin" }).catch(() => {});
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.clear();
      const stale = Object.keys(localStorage).filter(k => k.startsWith("rudlyn:session:"));
      stale.forEach(k => localStorage.removeItem(k));
    } catch {}
    setSession(null);
  };

  return <AuthContext.Provider value={{ session, signIn, signOut }}>{children}</AuthContext.Provider>;
}
