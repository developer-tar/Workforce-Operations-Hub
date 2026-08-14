import { useState } from "react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Lock, Globe, Save, CreditCard, ArrowRight, Scale, Check, ChevronDown, ChevronRight, ShieldCheck } from "lucide-react";
import PageBanner, { SectionCard, IMGS, B } from "@/components/ui/PageBanner";

export default function ClientSettings() {
  const { toast } = useToast();
  const [prefs, setPrefs] = useState({ approvals: true, billing: true, reports: true, updates: false, weekly: true });
  const [tz, setTz] = useState("Asia/Kolkata");

  const save = () => toast({ title: "Settings saved", description: "Your workspace preferences are updated." });

  const handleChangePassword = () => toast({
    title: "Password change",
    description: "A secure reset link has been sent to your registered email. Valid for 30 minutes.",
  });

  const handleTwoFactor = () => toast({
    title: "Two-factor authentication",
    description: "2FA is active via your authenticator app. To reset or change, contact security@rudlyn.com.",
  });

  const handleActiveSessions = () => toast({
    title: "Active sessions",
    description: "2 active sessions: Chrome on Mac (Mumbai) · iPhone Safari (Mumbai). To revoke, contact security@rudlyn.com.",
  });

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Workspace Settings" subtitle="Notifications · Security · Locale · Payment"
        image={IMGS.dashboard} badge={{ label: "Account" }} />

      <div className="px-8 py-7 max-w-[900px] mx-auto space-y-6">

        <SectionCard title="Email notifications">
          <div className="space-y-2">
            {[
              { k: "approvals" as const, label: "Pending approvals",       desc: "New timesheet, leave, expense, and training requests" },
              { k: "billing"   as const, label: "Billing & invoices",      desc: "New invoices, payment confirmations, dues" },
              { k: "reports"   as const, label: "Performance reports",     desc: "Monthly executive reports, growth digests" },
              { k: "weekly"    as const, label: "Weekly executive digest", desc: "Every Monday morning · curated highlights" },
              { k: "updates"   as const, label: "Platform updates",        desc: "New Rudlyn Nexus features and improvements" },
            ].map(o => (
              <div key={o.k} onClick={() => setPrefs(p => ({ ...p, [o.k]: !p[o.k] }))}
                className="flex items-start gap-3.5 p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 cursor-pointer transition-all select-none"
                style={prefs[o.k] ? { backgroundColor: B.primary + "06", borderColor: B.primary + "40" } : {}}>
                <div className="flex-shrink-0 w-5 h-5 rounded-md flex items-center justify-center border-2 transition-all mt-0.5"
                  style={prefs[o.k] ? { backgroundColor: B.primary, borderColor: B.primary } : { borderColor: "#cbd5e1", backgroundColor: "white" }}>
                  {prefs[o.k] && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                </div>
                <div className="flex-1">
                  <div className="text-[12.5px] font-bold text-slate-900">{o.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{o.desc}</div>
                </div>
                <div className="text-[10.5px] font-bold mt-0.5" style={{ color: prefs[o.k] ? B.emerald : "#94a3b8" }}>
                  {prefs[o.k] ? "On" : "Off"}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Locale & display">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">Timezone</label>
              <div className="relative">
                <select value={tz} onChange={e => setTz(e.target.value)}
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-400 appearance-none pr-9 cursor-pointer transition-colors">
                  <option value="Asia/Kolkata">Asia/Kolkata (IST · UTC+5:30)</option>
                  <option value="Asia/Dubai">Asia/Dubai (GST · UTC+4)</option>
                  <option value="Europe/London">Europe/London (GMT · UTC+0)</option>
                  <option value="America/New_York">America/New York (EST · UTC-5)</option>
                  <option value="America/Los_Angeles">America/Los Angeles (PST · UTC-8)</option>
                  <option value="Asia/Singapore">Asia/Singapore (SGT · UTC+8)</option>
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">Billing currency</label>
              <div className="relative">
                <select disabled
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 cursor-not-allowed opacity-80 appearance-none pr-9">
                  <option value="USD">US Dollar (USD · $)</option>
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 pointer-events-none" />
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5">All billing amounts are in USD. Wire transfers accepted in USD only.</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Payment method"
          action={
            <Link href="/client/payment-method">
              <span className="flex items-center gap-1 text-[11px] font-bold cursor-pointer hover:opacity-80 transition-opacity" style={{ color: B.primary }}>
                Manage <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          }
        >
          <Link href="/client/payment-method">
            <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 cursor-pointer transition-all">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "12" }}>
                <CreditCard className="w-5 h-5" style={{ color: B.primary }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-bold text-slate-900">Billing & Payment Method</div>
                <div className="text-[11.5px] text-slate-500 mt-0.5">Set up wire transfer or card · Enable monthly auto-pay · Pay invoices manually</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
          </Link>
        </SectionCard>

        <SectionCard title="Legal & privacy"
          action={
            <Link href="/client/legal">
              <span className="flex items-center gap-1 text-[11px] font-bold cursor-pointer hover:opacity-80 transition-opacity" style={{ color: B.primary }}>
                View <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          }
        >
          <Link href="/client/legal">
            <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 cursor-pointer transition-all">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "#64748b12" }}>
                <Scale className="w-5 h-5 text-slate-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-bold text-slate-900">Privacy Policy & Workforce Privacy Statement</div>
                <div className="text-[11.5px] text-slate-500 mt-0.5">DPDP Act 2023 · GDPR aligned · Data protection rights · Sub-processors</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
          </Link>
        </SectionCard>

        <SectionCard title="Security">
          <div className="space-y-2">
            <button onClick={handleChangePassword}
              className="w-full flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-left group">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "12" }}>
                <Lock className="w-4 h-4" style={{ color: B.primary }} />
              </div>
              <div className="flex-1">
                <div className="text-[12.5px] font-bold text-slate-900">Change password</div>
                <div className="text-[11px] text-slate-500">Last changed 18 days ago</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-400 transition-colors" />
            </button>

            <button onClick={handleTwoFactor}
              className="w-full flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-left group">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: B.emerald + "12" }}>
                <ShieldCheck className="w-4 h-4" style={{ color: B.emerald }} />
              </div>
              <div className="flex-1">
                <div className="text-[12.5px] font-bold text-slate-900">Two-factor authentication</div>
                <div className="text-[11px] text-slate-500">Active · Authenticator app</div>
              </div>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full" style={{ backgroundColor: "#d1fae5", color: "#065f46" }}>Active</span>
            </button>

            <button onClick={handleActiveSessions}
              className="w-full flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-left group">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: "#64748b12" }}>
                <Globe className="w-4 h-4 text-slate-500" />
              </div>
              <div className="flex-1">
                <div className="text-[12.5px] font-bold text-slate-900">Active sessions</div>
                <div className="text-[11px] text-slate-500">2 devices · Chrome on Mac · iPhone Safari</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-400 transition-colors" />
            </button>
          </div>
        </SectionCard>

        <div className="flex justify-end pb-2">
          <button onClick={save}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[12.5px] font-bold text-white shadow-md hover:opacity-90 active:scale-[0.98] transition-all"
            style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>
            <Save className="w-3.5 h-3.5" /> Save changes
          </button>
        </div>
      </div>
    </div>
  );
}
