import { FormEvent, useMemo, useState } from "react";
import { Link, useSearch } from "wouter";
import { AUTH_API } from "@/lib/auth";
import { Lock, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";

const NAVY_DK = "#061a3c";
const NAVY = "#0a579f";
const CYAN = "#22d3ee";
const GOLD = "#f4b740";
const MAGENTA = "#e11d74";

const MIN_LEN = 8;

export default function ResetPassword() {
  const search = useSearch();
  const token = useMemo(() => new URLSearchParams(search).get("token") ?? "", [search]);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const validate = () => {
    const errs: { password?: string; confirm?: string } = {};
    if (password.length < MIN_LEN) {
      errs.password = `Password must be at least ${MIN_LEN} characters.`;
    }
    if (confirm !== password) {
      errs.confirm = "Passwords do not match.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError("This reset link is missing its token. Please request a new one.");
      return;
    }
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch(`${AUTH_API}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string };
      setLoading(false);
      if (res.status === 429) {
        setError(data.error ?? "Too many requests. Please wait a few minutes and try again.");
        return;
      }
      if (!res.ok || !data.success) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setDone(true);
    } catch {
      setLoading(false);
      setError("Could not reach the server. Please try again.");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-white text-slate-900 relative px-6 py-10">
      <div className="absolute top-0 left-0 right-0 h-[3px]"
        style={{ background: `linear-gradient(90deg, transparent 5%, ${GOLD} 25%, ${CYAN} 55%, ${MAGENTA} 85%, transparent 98%)` }} />

      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[16px] text-white shadow-lg"
            style={{ background: `linear-gradient(135deg, ${CYAN}, ${NAVY}, ${MAGENTA})` }}>R</div>
          <div>
            <div><span className="font-bold text-[16px]">RUDLYN</span><span className="font-black text-[16px] ml-1" style={{ color: NAVY }}>NEXUS</span></div>
            <div className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-slate-500">Workforce OS</div>
          </div>
        </div>

        {!token ? (
          <div>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5" style={{ background: "#fef2f2" }}>
              <AlertCircle className="w-6 h-6 text-rose-600" />
            </div>
            <h2 className="text-[28px] font-black tracking-tight text-slate-900">This reset link isn't valid</h2>
            <p className="text-[13.5px] text-slate-500 mt-2 leading-relaxed">
              The link is missing its reset token — it may have been truncated or already used. Request a new
              link and use it within its validity window.
            </p>
            <Link href="/forgot-password"
              className="mt-6 w-full flex items-center justify-center gap-2 text-[13.5px] font-bold py-3 rounded-xl text-white shadow-lg transition-all hover:shadow-xl"
              style={{ background: `linear-gradient(135deg, ${NAVY_DK}, ${NAVY}, ${CYAN})` }}>
              Request a new link <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/login"
              className="mt-3 block text-center text-[12.5px] font-semibold text-slate-500 hover:text-slate-700 transition-colors">
              Back to sign in
            </Link>
          </div>
        ) : done ? (
          <div>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
              style={{ background: "#dcfce7" }}>
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            </div>
            <h2 className="text-[28px] font-black tracking-tight text-slate-900">Password updated</h2>
            <p className="text-[13.5px] text-slate-500 mt-2 leading-relaxed">
              Your password has been changed. You can now sign in with your new password.
            </p>
            <Link href="/login"
              className="mt-6 w-full flex items-center justify-center gap-2 text-[13.5px] font-bold py-3 rounded-xl text-white shadow-lg transition-all hover:shadow-xl"
              style={{ background: `linear-gradient(135deg, ${NAVY_DK}, ${NAVY}, ${CYAN})` }}>
              Go to sign in <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            <h2 className="text-[28px] font-black tracking-tight text-slate-900">Set a new password</h2>
            <p className="text-[13.5px] text-slate-500 mt-1.5">
              Choose a strong password of at least {MIN_LEN} characters.
            </p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">New password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password" value={password}
                    onChange={e => { setPassword(e.target.value); setFieldErrors(f => ({ ...f, password: undefined })); }}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 text-[13.5px] rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all"
                    autoComplete="new-password" required
                  />
                </div>
                {fieldErrors.password && (
                  <span className="mt-1.5 block text-[11.5px] font-medium text-rose-600">{fieldErrors.password}</span>
                )}
              </div>

              <div>
                <label className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Confirm password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password" value={confirm}
                    onChange={e => { setConfirm(e.target.value); setFieldErrors(f => ({ ...f, confirm: undefined })); }}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 text-[13.5px] rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all"
                    autoComplete="new-password" required
                  />
                </div>
                {fieldErrors.confirm && (
                  <span className="mt-1.5 block text-[11.5px] font-medium text-rose-600">{fieldErrors.confirm}</span>
                )}
              </div>

              {error && (
                <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border" style={{ borderColor: "#fecaca", backgroundColor: "#fef2f2" }}>
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
                  <span className="text-[12.5px] text-rose-700 font-medium">{error}</span>
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 text-[13.5px] font-bold py-3 rounded-xl text-white shadow-lg transition-all hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: `linear-gradient(135deg, ${NAVY_DK}, ${NAVY}, ${CYAN})` }}>
                {loading ? "Updating…" : <>Update password <ArrowRight className="w-4 h-4" /></>}
              </button>

              <Link href="/login"
                className="block text-center text-[12.5px] font-semibold text-slate-500 hover:text-slate-700 transition-colors">
                Back to sign in
              </Link>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
