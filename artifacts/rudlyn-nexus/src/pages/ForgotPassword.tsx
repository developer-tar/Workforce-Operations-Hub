import { FormEvent, useState } from "react";
import { Link } from "wouter";
import { AUTH_API } from "@/lib/auth";
import { Mail, ArrowRight, ArrowLeft, AlertCircle, MailCheck } from "lucide-react";

const NAVY_DK = "#061a3c";
const NAVY = "#0a579f";
const CYAN = "#22d3ee";
const GOLD = "#f4b740";
const MAGENTA = "#e11d74";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${AUTH_API}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string };
      setLoading(false);
      if (res.status === 429) {
        setError(data.error ?? "Too many requests. Please wait a few minutes and try again.");
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      // Always show the neutral success state — never reveal whether the account exists.
      setSent(true);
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

        {sent ? (
          <div>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
              style={{ background: `${CYAN}1a` }}>
              <MailCheck className="w-6 h-6" style={{ color: NAVY }} />
            </div>
            <h2 className="text-[28px] font-black tracking-tight text-slate-900">Check your email</h2>
            <p className="text-[13.5px] text-slate-500 mt-2 leading-relaxed">
              If an account exists for that email, a password reset link has been sent.
              The link expires in 30 minutes.
            </p>
            <div className="mt-6 space-y-3">
              <Link href="/login"
                className="w-full flex items-center justify-center gap-2 text-[13.5px] font-bold py-3 rounded-xl text-white shadow-lg transition-all hover:shadow-xl"
                style={{ background: `linear-gradient(135deg, ${NAVY_DK}, ${NAVY}, ${CYAN})` }}>
                Back to sign in
              </Link>
              <button type="button" onClick={() => { setSent(false); setEmail(""); }}
                className="w-full text-center text-[12.5px] font-semibold text-slate-500 hover:text-slate-700 transition-colors">
                Use a different email
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-[28px] font-black tracking-tight text-slate-900">Forgot your password?</h2>
            <p className="text-[13.5px] text-slate-500 mt-1.5">
              Enter your official email and we'll send you a link to reset it.
            </p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Official email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@rudlyn.com or you@yourcompany.com"
                    className="w-full pl-10 pr-4 py-3 text-[13.5px] rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all"
                    autoComplete="email" required
                  />
                </div>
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
                {loading ? "Sending link…" : <>Send reset link <ArrowRight className="w-4 h-4" /></>}
              </button>

              <Link href="/login"
                className="flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-slate-500 hover:text-slate-700 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
              </Link>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
