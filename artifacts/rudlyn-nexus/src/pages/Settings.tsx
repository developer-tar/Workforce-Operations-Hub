import { useState } from "react";
import { Settings as SettingsIcon, Bell, Lock, Globe, Monitor, Smartphone, Shield, Key, LogOut, ChevronRight, Check } from "lucide-react";
import { Link } from "wouter";
import DetailScaffold, { FormCard } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { downloadCSV, downloadJSON } from "@/lib/download";

type Session = { device: string; location: string; ip: string; current: boolean; last: string };
const SEED_SESSIONS: Session[] = [
  { device: "Chrome on macOS",    location: "Bangalore, IN", ip: "103.21.x.x", current: true,  last: "Active now" },
  { device: "Rudlyn Mobile App",  location: "Bangalore, IN", ip: "103.21.x.x", current: false, last: "2h ago" },
  { device: "Safari on iPad",     location: "Bangalore, IN", ip: "103.21.x.x", current: false, last: "Yesterday" },
  { device: "Edge on Windows",    location: "Pune, IN",      ip: "103.55.x.x", current: false, last: "5 days ago" },
];

const SECTIONS = [
  { id: "account",       label: "Account",        icon: SettingsIcon },
  { id: "notifications", label: "Notifications",  icon: Bell },
  { id: "security",      label: "Security",       icon: Lock },
  { id: "appearance",    label: "Appearance",     icon: Monitor },
  { id: "devices",       label: "Devices & Sessions", icon: Smartphone },
  { id: "privacy",       label: "Privacy & Data", icon: Shield },
];

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)} className="w-9 h-5 rounded-full transition-colors relative" style={{ backgroundColor: on ? B.primary : "#cbd5e1" }}>
      <span className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all" style={{ left: on ? "18px" : "2px" }} />
    </button>
  );
}

export default function Settings() {
  const { toast } = useToast();
  const [active, setActive] = useState("account");
  const [prefs, setPrefs] = useState({
    emailDigest: true, pushNotif: true, slackAlerts: false, smsAlerts: false,
    approvalAlerts: true, payslipReady: true, learningReminders: false, holidayUpdates: true,
    twoFactor: true, biometric: false, sessionTimeout: true,
    theme: "light", language: "en-IN", density: "comfortable",
  });

  const update = (k: keyof typeof prefs, v: any) => {
    setPrefs(p => ({ ...p, [k]: v }));
    toast({ title: "Saved", description: "Your preference has been updated" });
  };

  const [sessions, setSessions] = useState<Session[]>(SEED_SESSIONS);

  return (
    <DetailScaffold title="Settings" subtitle="Account · Notifications · Security · Appearance · Devices · Privacy"
      image={IMGS.profile} badge={{ label: "Preferences" }}>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <aside className="bg-white rounded-2xl border border-slate-100 shadow-sm p-3 h-fit">
          {SECTIONS.map(s => (
            <button key={s.id} onClick={() => setActive(s.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all"
              style={active === s.id ? { backgroundColor: B.primary + "12", color: B.primary } : { color: "#475569" }}>
              <s.icon className="w-4 h-4" />
              <span className="text-[13px] font-semibold">{s.label}</span>
              {active === s.id && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
            </button>
          ))}
        </aside>

        {/* Content */}
        <div className="lg:col-span-3 space-y-5">
          {active === "account" && (
            <FormCard title="Account Information">
              <div className="space-y-4">
                {[
                  { label: "Full Name", value: "Arjun Patra" },
                  { label: "Employee ID", value: "RUD-2024-0847" },
                  { label: "Work Email", value: "arjun.patra@rudlyn.com" },
                  { label: "Designation", value: "Sr. Marketing Manager" },
                  { label: "Department", value: "Brand & Performance Marketing" },
                  { label: "Reporting Manager", value: "Priya Menon" },
                ].map(f => (
                  <div key={f.label} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                    <span className="text-[12px] font-semibold text-slate-500">{f.label}</span>
                    <span className="text-[13px] font-bold text-slate-800">{f.value}</span>
                  </div>
                ))}
                <Link href="/profile/edit">
                  <button className="text-[12px] font-bold px-4 py-2 rounded-xl text-white transition-all hover:opacity-90" style={{ backgroundColor: B.primary }}>
                    Edit Profile
                  </button>
                </Link>
              </div>
            </FormCard>
          )}

          {active === "notifications" && (
            <FormCard title="Notification Preferences">
              <div className="space-y-1">
                {[
                  { k: "emailDigest" as const,        label: "Daily email digest",        desc: "Summary of approvals, tasks, and announcements at 8 AM IST" },
                  { k: "pushNotif" as const,          label: "Browser push notifications", desc: "Real-time alerts on your devices" },
                  { k: "slackAlerts" as const,        label: "Slack alerts",              desc: "Forward critical alerts to Slack" },
                  { k: "smsAlerts" as const,          label: "SMS alerts (critical only)", desc: "Payroll and security alerts via SMS" },
                  { k: "approvalAlerts" as const,     label: "Approval requests",         desc: "When something needs your approval" },
                  { k: "payslipReady" as const,       label: "Payslip ready",             desc: "When your monthly payslip is published" },
                  { k: "learningReminders" as const,  label: "Learning reminders",        desc: "Course deadlines and recommendations" },
                  { k: "holidayUpdates" as const,     label: "Holiday & policy updates",  desc: "Calendar and policy change notices" },
                ].map(p => (
                  <div key={p.k} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                    <div>
                      <p className="text-[13px] font-bold text-slate-800">{p.label}</p>
                      <p className="text-[11px] text-slate-400">{p.desc}</p>
                    </div>
                    <Toggle on={prefs[p.k]} onChange={v => update(p.k, v)} />
                  </div>
                ))}
              </div>
            </FormCard>
          )}

          {active === "security" && (
            <>
              <FormCard title="Security">
                {[
                  { k: "twoFactor" as const,      label: "Two-Factor Authentication (2FA)", desc: "Use Microsoft Authenticator or SMS codes" },
                  { k: "biometric" as const,      label: "Biometric login on mobile",         desc: "Use Face ID / fingerprint to sign in" },
                  { k: "sessionTimeout" as const, label: "Auto-logout after 30 min idle",      desc: "Recommended on shared devices" },
                ].map(p => (
                  <div key={p.k} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                    <div>
                      <p className="text-[13px] font-bold text-slate-800">{p.label}</p>
                      <p className="text-[11px] text-slate-400">{p.desc}</p>
                    </div>
                    <Toggle on={prefs[p.k]} onChange={v => update(p.k, v)} />
                  </div>
                ))}
              </FormCard>
              <FormCard title="Password">
                <Link href="/settings/security/password"><button
                  className="text-[12px] font-bold px-4 py-2 rounded-xl border flex items-center gap-2 hover:bg-slate-50 transition-colors"
                  style={{ borderColor: B.primary + "30", color: B.primary }}>
                  <Key className="w-3.5 h-3.5" /> Change Password
                </button></Link>
                <p className="text-[11px] text-slate-400 mt-3">Last changed: 47 days ago. We recommend rotating your password every 90 days.</p>
              </FormCard>
            </>
          )}

          {active === "appearance" && (
            <FormCard title="Appearance">
              <div className="space-y-5">
                <div>
                  <p className="text-[12px] font-bold text-slate-600 mb-2">Theme</p>
                  <div className="grid grid-cols-3 gap-3">
                    {["light", "dark", "system"].map(t => (
                      <button key={t} onClick={() => update("theme", t)}
                        className="p-4 rounded-xl border-2 text-[12px] font-bold capitalize transition-all"
                        style={prefs.theme === t ? { borderColor: B.primary, backgroundColor: B.primary + "08", color: B.primary } : { borderColor: "#e2e8f0", color: "#64748b" }}>
                        {prefs.theme === t && <Check className="w-3.5 h-3.5 mx-auto mb-1" />}
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[12px] font-bold text-slate-600 mb-2">Language</p>
                  <select value={prefs.language} onChange={e => update("language", e.target.value)}
                    className="w-full px-3 py-2 text-[13px] border border-slate-200 rounded-xl bg-white">
                    <option value="en-IN">English (India)</option>
                    <option value="hi-IN">हिंदी (Hindi)</option>
                    <option value="ta-IN">தமிழ் (Tamil)</option>
                    <option value="te-IN">తెలుగు (Telugu)</option>
                    <option value="kn-IN">ಕನ್ನಡ (Kannada)</option>
                  </select>
                </div>
                <div>
                  <p className="text-[12px] font-bold text-slate-600 mb-2">Display Density</p>
                  <div className="grid grid-cols-3 gap-3">
                    {["compact", "comfortable", "spacious"].map(d => (
                      <button key={d} onClick={() => update("density", d)}
                        className="px-3 py-2 rounded-xl border text-[12px] font-bold capitalize transition-all"
                        style={prefs.density === d ? { borderColor: B.primary, backgroundColor: B.primary + "08", color: B.primary } : { borderColor: "#e2e8f0", color: "#64748b" }}>
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </FormCard>
          )}

          {active === "devices" && (
            <FormCard title="Active Sessions">
              <div className="divide-y divide-slate-50">
                {sessions.map((s, i) => (
                  <div key={i} className="py-3 flex items-center gap-3">
                    <Globe className="w-4 h-4 text-slate-400" />
                    <div className="flex-1">
                      <p className="text-[13px] font-bold text-slate-800">{s.device} {s.current && <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "#05966915", color: "#059669" }}>This device</span>}</p>
                      <p className="text-[11px] text-slate-400">{s.location} · {s.ip} · {s.last}</p>
                    </div>
                    {!s.current && (
                      <button onClick={() => { setSessions(xs => xs.filter((_, j) => j !== i)); toast({ title: "Session ended", description: s.device }); }}
                        className="text-[11px] font-bold px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors">
                        Sign out
                      </button>
                    )}
                  </div>
                ))}
                {sessions.filter(s => !s.current).length === 0 && (
                  <div className="py-4 text-[12px] text-slate-400 text-center">No other active sessions.</div>
                )}
              </div>
              <button onClick={() => { setSessions(xs => xs.filter(s => s.current)); toast({ title: "All other sessions ended", description: "You remain signed in on this device" }); }}
                disabled={sessions.filter(s => !s.current).length === 0}
                className="mt-4 text-[11px] font-bold flex items-center gap-1.5 hover:underline disabled:opacity-40 disabled:cursor-not-allowed" style={{ color: "#dc2626" }}>
                <LogOut className="w-3.5 h-3.5" /> Sign out of all other devices
              </button>
            </FormCard>
          )}

          {active === "privacy" && (
            <>
              <FormCard title="Privacy & Data">
                <p className="text-[12px] text-slate-500 mb-4">Manage how Rudlyn handles your personal data. Subject to applicable data-protection laws (DPDP Act 2023, GDPR for EU contractors).</p>
                {[
                  { label: "Download my data archive",         desc: "JSON of all your profile, payroll, and document data", action: () => { downloadJSON("Rudlyn-MyData.json", { profile: { name: "Arjun Patra", email: "arjun.patra@rudlyn.com", department: "Brand & Performance Marketing" }, prefs, sessions, exportedAt: new Date().toISOString() }); toast({ title: "Data archive downloaded", description: "JSON file saved" }); } },
                  { label: "View data sharing log",             desc: "Audit of who accessed your records", action: () => { downloadCSV("Rudlyn-DataSharingLog.csv", [["Date","Accessor","System","Reason"], ["2026-05-10","HR Ops · Neha Agarwal","Workday","Annual review"], ["2026-04-22","Payroll Team","ADP","Salary processing"], ["2026-03-15","IT Security","Okta","Access audit"]]); toast({ title: "Sharing log downloaded", description: "Last 90 days · CSV" }); } },
                  { label: "Request data deletion (post-exit)", desc: "Schedule erasure of personal data after notice period", action: () => { toast({ title: "Deletion request submitted", description: "Privacy Office will confirm within 5 working days" }); } },
                ].map(b => (
                  <button key={b.label} onClick={b.action}
                    className="w-full flex items-center justify-between py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50/40 px-2 rounded-lg transition-colors text-left">
                    <div>
                      <p className="text-[13px] font-bold text-slate-800">{b.label}</p>
                      <p className="text-[11px] text-slate-400">{b.desc}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </button>
                ))}
              </FormCard>
              <Link href="/policies"><button className="text-[12px] font-bold hover:underline" style={{ color: B.primary }}>View Full Privacy Policy →</button></Link>
            </>
          )}
        </div>
      </div>
    </DetailScaffold>
  );
}
