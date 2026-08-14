import { useState } from "react";
import { Settings, ShieldCheck, Briefcase, Globe, Bell, KeyRound, Database, Users, ChevronDown, ChevronUp, Check } from "lucide-react";
import { AdminPageHeader, Card, Pill, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";

type SettingTab = "org" | "security" | "integrations" | "notifications" | "data";

type Integration = { id: string; name: string; logo: string; status: "Connected" | "Disconnected" | "Setup Required"; category: string; };

const INTEGRATIONS: Integration[] = [
  { id: "slack",      name: "Slack",             logo: "S",  status: "Connected",      category: "Communication" },
  { id: "teams",      name: "Microsoft Teams",   logo: "T",  status: "Connected",      category: "Communication" },
  { id: "docusign",   name: "DocuSign",          logo: "D",  status: "Connected",      category: "Documents" },
  { id: "razorpay",   name: "Razorpay",          logo: "R",  status: "Connected",      category: "Payments" },
  { id: "zoho",       name: "Zoho Books",        logo: "Z",  status: "Setup Required", category: "Finance" },
  { id: "gsuite",     name: "Google Workspace",  logo: "G",  status: "Connected",      category: "Productivity" },
  { id: "jira",       name: "Jira",              logo: "J",  status: "Connected",      category: "Projects" },
  { id: "einvoice",   name: "e-Invoice Portal",  logo: "E",  status: "Connected",      category: "Compliance" },
  { id: "greythr",    name: "greytHR",           logo: "GH", status: "Disconnected",   category: "HRMS" },
  { id: "darwinbox",  name: "Darwinbox",         logo: "DB", status: "Connected",      category: "HRMS" },
  { id: "tableau",    name: "Tableau",           logo: "TB", status: "Setup Required", category: "Analytics" },
  { id: "bigquery",   name: "Google BigQuery",   logo: "BQ", status: "Connected",      category: "Analytics" },
];

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)} role="switch" aria-checked={on}
      className={`relative w-10 h-5 rounded-full transition-colors ${on ? "bg-violet-600" : "bg-slate-200"}`}>
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${on ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );
}

export default function AdminSettings() {
  const [tab, setTab] = useState<SettingTab>("org");
  const { toast } = useToast();

  const [security, setSecurity] = useState({ sso: true, mfa: true, ipAllowlist: false, sessionTimeout: "8h", auditLog: true, passwordPolicy: "Strong" });
  const [notifPrefs, setNotifPrefs] = useState({ criticalAlerts: true, approvalQueue: true, payrollEvents: true, contractRenewals: true, complianceDeadlines: true, weeklyDigest: false });

  const save = (section: string) => toast({ title: `${section} settings saved`, description: "Changes will take effect immediately." });

  const TABS: [SettingTab, string, typeof Settings][] = [
    ["org",           "Organisation",   Globe],
    ["security",      "Security",       ShieldCheck],
    ["integrations",  "Integrations",   Briefcase],
    ["notifications", "Notifications",  Bell],
    ["data",          "Data & Export",  Database],
  ];

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Settings" }]}
        eyebrow="Administration"
        title="Workspace Settings"
        subtitle="Organisation profile, branding, security, integrations, billing entities and data residency."
      />
      <Section>
        {/* Tab nav */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm flex-wrap">
          {TABS.map(([k, l, Icon]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-bold transition-all ${tab === k ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              style={tab === k ? { background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` } : {}}>
              <Icon className="w-3.5 h-3.5" />{l}
            </button>
          ))}
        </div>

        {tab === "org" && (
          <Card title="Organisation Profile">
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-5">
                {[
                  { label: "Legal Entity Name",    value: "Rudlyn Technology Pvt. Ltd." },
                  { label: "CIN",                  value: "U72900MH2019PTC000001" },
                  { label: "GST Registration No.", value: "27AABCR1234A1Z5" },
                  { label: "PAN",                  value: "AABCR1234A" },
                  { label: "Registered Address",   value: "Level 8, One BKC, Bandra Kurla Complex, Mumbai 400051" },
                  { label: "CEO / Authorized Signatory", value: "Basanti Patra" },
                ].map(f => (
                  <div key={f.label}>
                    <label className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">{f.label}</label>
                    <input defaultValue={f.value}
                      className="mt-1.5 w-full px-3 py-2 text-[13px] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-200 bg-white font-semibold text-slate-800" />
                  </div>
                ))}
              </div>
              <div>
                <label className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Office Locations</label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {["Mumbai (HQ)", "Bengaluru", "Gurugram", "Pune", "Chennai", "Hyderabad"].map(loc => (
                    <Pill key={loc} color="violet">{loc}</Pill>
                  ))}
                  <button className="px-2.5 py-0.5 text-[10.5px] font-bold text-violet-600 border border-dashed border-violet-300 rounded-md hover:bg-violet-50">+ Add</button>
                </div>
              </div>
              <button onClick={() => save("Organisation")}
                className="px-5 py-2 text-[13px] font-bold rounded-xl text-white shadow-md"
                style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
                Save Changes
              </button>
            </div>
          </Card>
        )}

        {tab === "security" && (
          <Card title="Security Configuration">
            <div className="p-6 space-y-5">
              {([
                { key: "sso",         label: "Single Sign-On (SSO)",        desc: "Google Workspace SSO via SAML 2.0" },
                { key: "mfa",         label: "Multi-Factor Authentication",  desc: "Mandatory TOTP for all admin roles" },
                { key: "ipAllowlist", label: "IP Allowlisting",             desc: "Restrict admin console to office IPs" },
                { key: "auditLog",    label: "Audit Log Export",            desc: "Auto-export admin audit trail to GCS" },
              ] as { key: keyof typeof security; label: string; desc: string }[]).map(s => (
                <div key={s.key} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="text-[13px] font-bold text-slate-900">{s.label}</p>
                    <p className="text-[11.5px] text-slate-500 mt-0.5">{s.desc}</p>
                  </div>
                  <Toggle on={security[s.key] as boolean}
                    onChange={v => setSecurity(prev => ({ ...prev, [s.key]: v }))} />
                </div>
              ))}
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-[13px] font-bold text-slate-900">Session Timeout</p>
                  <p className="text-[11.5px] text-slate-500">Auto-logout inactive admin sessions</p>
                </div>
                <select value={security.sessionTimeout} onChange={e => setSecurity(p => ({ ...p, sessionTimeout: e.target.value }))}
                  className="px-3 py-2 text-[12px] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-200">
                  {["1h","2h","4h","8h","Never"].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-[13px] font-bold text-slate-900">Password Policy</p>
                  <p className="text-[11.5px] text-slate-500">Minimum complexity requirements</p>
                </div>
                <select value={security.passwordPolicy} onChange={e => setSecurity(p => ({ ...p, passwordPolicy: e.target.value }))}
                  className="px-3 py-2 text-[12px] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-200">
                  {["Basic","Medium","Strong","Very Strong"].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <button onClick={() => save("Security")}
                className="px-5 py-2 text-[13px] font-bold rounded-xl text-white shadow-md"
                style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
                Save Security Settings
              </button>
            </div>
          </Card>
        )}

        {tab === "integrations" && (
          <Card title="Connected Integrations">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-100 p-0">
              {INTEGRATIONS.map(int => (
                <div key={int.id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50/60 border-b border-slate-100 last:border-b-0">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-[11px] text-white shrink-0"
                    style={{ backgroundColor: int.status === "Connected" ? NAVY : int.status === "Setup Required" ? GOLD : "#94a3b8" }}>
                    {int.logo}
                  </div>
                  <div className="flex-1">
                    <p className="text-[13px] font-bold text-slate-900">{int.name}</p>
                    <p className="text-[10.5px] text-slate-400">{int.category}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Pill color={int.status === "Connected" ? "emerald" : int.status === "Setup Required" ? "amber" : "slate"}>
                      {int.status}
                    </Pill>
                    <button onClick={() => toast({ title: `${int.name} ${int.status === "Connected" ? "disconnecting…" : "connecting…"}` })}
                      className={`px-2.5 py-1 text-[10.5px] font-bold rounded-lg border transition-colors ${
                        int.status === "Connected" ? "border-rose-200 text-rose-600 hover:bg-rose-50" : "border-violet-200 text-violet-600 hover:bg-violet-50"
                      }`}>
                      {int.status === "Connected" ? "Disconnect" : "Connect"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {tab === "notifications" && (
          <Card title="Admin Notification Preferences">
            <div className="p-6 space-y-4">
              {([
                { key: "criticalAlerts",       label: "Critical Alerts",          desc: "SLA breaches, overdue invoices, BGV flags" },
                { key: "approvalQueue",        label: "Approval Queue",           desc: "Promotions, off-cycle hikes, exception waivers" },
                { key: "payrollEvents",        label: "Payroll Events",           desc: "Payroll run start, completion, exceptions" },
                { key: "contractRenewals",     label: "Contract Renewal Alerts",  desc: "Contracts expiring in ≤90 days" },
                { key: "complianceDeadlines",  label: "Compliance Deadlines",     desc: "PF, ESI, PT, TDS filing reminders" },
                { key: "weeklyDigest",         label: "Weekly Summary Digest",    desc: "Every Monday 9am — workforce & finance snapshot" },
              ] as { key: keyof typeof notifPrefs; label: string; desc: string }[]).map(n => (
                <div key={n.key} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="text-[13px] font-bold text-slate-900">{n.label}</p>
                    <p className="text-[11.5px] text-slate-500 mt-0.5">{n.desc}</p>
                  </div>
                  <Toggle on={notifPrefs[n.key]}
                    onChange={v => setNotifPrefs(prev => ({ ...prev, [n.key]: v }))} />
                </div>
              ))}
              <div className="pt-2">
                <p className="text-[11px] text-slate-400 mb-3">Notification delivery channels:</p>
                <div className="flex gap-2 flex-wrap">
                  {["Email", "Slack DM", "In-App", "MS Teams"].map(ch => (
                    <label key={ch} className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" defaultChecked={["Email","In-App"].includes(ch)} className="rounded border-slate-300" />
                      <span className="text-[12px] font-semibold text-slate-700">{ch}</span>
                    </label>
                  ))}
                </div>
              </div>
              <button onClick={() => save("Notification")}
                className="px-5 py-2 text-[13px] font-bold rounded-xl text-white shadow-md"
                style={{ background: `linear-gradient(135deg, ${NAVY}, ${VIOLET})` }}>
                Save Preferences
              </button>
            </div>
          </Card>
        )}

        {tab === "data" && (
          <Card title="Data Management & Export">
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { title: "Employee Data Export",    desc: "Full HRMS dump — all FTEs, salaries, contracts",    btn: "Export XLSX", color: EMERALD },
                  { title: "Payroll Ledger Export",   desc: "All payroll runs FY24 → FY26 with slip-level detail",btn: "Export XLSX", color: GOLD    },
                  { title: "Compliance Records",      desc: "Statutory filings, challans, ACK receipts",         btn: "Export ZIP",  color: VIOLET  },
                  { title: "Audit Trail",             desc: "Admin console action log — last 90 days",           btn: "Export CSV",  color: NAVY    },
                ].map(item => (
                  <div key={item.title} className="border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors">
                    <p className="text-[13px] font-bold text-slate-900 mb-1">{item.title}</p>
                    <p className="text-[11.5px] text-slate-500 mb-3">{item.desc}</p>
                    <button onClick={() => toast({ title: `${item.title} export started`, description: "You will receive an email when the file is ready." })}
                      className="px-4 py-2 text-[11.5px] font-bold rounded-lg text-white"
                      style={{ backgroundColor: item.color }}>
                      {item.btn}
                    </button>
                  </div>
                ))}
              </div>
              <div className="border border-rose-100 rounded-xl p-4 bg-rose-50/40">
                <p className="text-[13px] font-bold text-rose-700 mb-1">Danger Zone</p>
                <p className="text-[11.5px] text-rose-500 mb-3">These actions are irreversible. Proceed only if you are certain.</p>
                <div className="flex gap-2">
                  <button onClick={() => toast({ title: "Action blocked", description: "Please contact system administrator for irreversible operations.", variant: "destructive" })}
                    className="px-4 py-2 text-[11.5px] font-bold rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-100">
                    Purge Archived Data
                  </button>
                  <button onClick={() => toast({ title: "Action blocked", description: "Please contact system administrator.", variant: "destructive" })}
                    className="px-4 py-2 text-[11.5px] font-bold rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-100">
                    Reset Workspace
                  </button>
                </div>
              </div>
            </div>
          </Card>
        )}
      </Section>
    </div>
  );
}
