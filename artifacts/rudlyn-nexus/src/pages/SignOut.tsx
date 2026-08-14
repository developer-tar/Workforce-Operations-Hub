import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { LogOut, Shield, ArrowLeft } from "lucide-react";
import { B } from "@/components/ui/PageBanner";
import { useAuth } from "@/lib/auth";

export default function SignOut() {
  const [, setLocation] = useLocation();
  const { signOut } = useAuth();
  const [count, setCount] = useState(5);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    signOut();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (paused) return;
    if (count <= 0) { setLocation("/login"); return; }
    const t = setTimeout(() => setCount(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count, setLocation, paused]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: B.primary + "12" }}>
          <LogOut className="w-7 h-7" style={{ color: B.primary }} />
        </div>
        <h1 className="text-[22px] font-black text-slate-800 mb-2">You've been signed out</h1>
        <p className="text-[13px] text-slate-500 mb-6">Thank you for using Rudlyn Nexus. Redirecting to sign-in in {count}s…</p>

        <div className="rounded-xl p-3 flex items-start gap-3 mb-5" style={{ backgroundColor: "#05966908" }}>
          <Shield className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#059669" }} />
          <div className="text-left">
            <p className="text-[12px] font-bold text-slate-800">Session ended securely</p>
            <p className="text-[11px] text-slate-500">For your safety, all active tokens have been revoked on this device.</p>
          </div>
        </div>

        <button onClick={() => { setPaused(true); setLocation("/login"); }}
          className="w-full text-[13px] font-bold px-5 py-3 rounded-xl text-white flex items-center justify-center gap-2 transition-all hover:opacity-90"
          style={{ backgroundColor: B.primary }}>
          <ArrowLeft className="w-3.5 h-3.5" /> Sign back in
        </button>
      </div>
    </div>
  );
}
