import { useState } from "react";
import { KeyRound, Plus, Users, ShieldCheck, MoreHorizontal, Activity, Sparkles } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY, MAGENTA } from "./_shared";
import { ADMIN_PERMS, type AdminRole } from "@/lib/auth";
import { ADMIN_ROLE_LABELS } from "@/lib/demoAccounts";
import { CreateAdminSheet } from "@/components/admin/CreateAccountSheet";
import { useAccountStore } from "@/lib/accountStore";

type AdminUser = {
  id: string; name: string; initials: string; email: string; role: AdminRole;
  designation: string; status: "Active" | "Invited" | "Suspended"; lastSeen: string;
};

const USERS: AdminUser[] = [
  { id: "RUD-ADM-0001", name: "Vikram Singh",  initials: "VS", email: "admin@rudlyn.com",     role: "full_admin", designation: "Chief Operating Officer",  status: "Active",  lastSeen: "Just now" },
  { id: "RUD-ADM-0102", name: "Neha Gupta",    initials: "NG", email: "recruiter@rudlyn.com", role: "recruiter",  designation: "Talent Acquisition Lead",   status: "Active",  lastSeen: "12 min ago" },
  { id: "RUD-ADM-0204", name: "Karthik Rao",   initials: "KR", email: "hr@rudlyn.com",        role: "hr",         designation: "HR Business Partner",       status: "Active",  lastSeen: "38 min ago" },
  { id: "RUD-ADM-0307", name: "Meera Iyer",    initials: "MI", email: "finance@rudlyn.com",   role: "finance",    designation: "Finance Controller",         status: "Active",  lastSeen: "2 hr ago" },
  { id: "RUD-ADM-0411", name: "Aman Patil",    initials: "AP", email: "aman.patil@rudlyn.com",role: "recruiter",  designation: "Sr. Recruiter (Tech)",       status: "Active",  lastSeen: "Yesterday" },
  { id: "RUD-ADM-0512", name: "Divya Krishnan",initials: "DK", email: "divya.k@rudlyn.com",   role: "hr",         designation: "HRBP — South",               status: "Active",  lastSeen: "Today" },
  { id: "RUD-ADM-0617", name: "Suresh Bhat",   initials: "SB", email: "suresh.b@rudlyn.com",  role: "finance",    designation: "Sr. Finance Analyst",         status: "Invited", lastSeen: "—" },
];

const ROLE_COLOR: Record<AdminRole, "violet" | "indigo" | "emerald" | "amber"> = {
  full_admin: "violet", recruiter: "indigo", hr: "emerald", finance: "amber",
};

const PERM_LABELS: Record<string, string> = {
  "*": "All sections", dashboard: "Admin Home", recruitment: "Recruitment",
  employees: "Employees", onboarding: "Onboarding", performance: "Performance & L&D",
  leave: "Leave & Attendance", timesheet: "Timesheet Approvals",
  policies: "Policies", clients: "Clients", payroll: "Payroll Runs", salaries: "Salary Roster",
  billing: "Billing & Invoices", invoices: "Statements", reports: "Reports & Analytics",
  compliance: "Statutory Compliance", users: "Admin Users & Roles", settings: "Workspace Settings",
  "bank-accounts": "Salary Accounts", "hr-promotions": "Promotions", reimbursements: "Reimbursements",
  "payment-methods": "Payment Methods", "payment-requests": "Payment Requests", helpdesk: "Helpdesk",
};

export default function AdminUsers() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const store = useAccountStore();

  const dynamicAsUsers: (AdminUser & { isNew?: boolean })[] = store.admins.map(d => ({
    id: d.empId, name: d.name, initials: d.initials, email: d.email,
    role: d.adminRole, designation: d.designation, status: "Active" as const,
    lastSeen: "Never", isNew: true,
  }));

  const allUsers: (AdminUser & { isNew?: boolean })[] = [...dynamicAsUsers, ...USERS];

  const counts = allUsers.reduce<Record<AdminRole, number>>((acc, u) => {
    acc[u.role] = (acc[u.role] ?? 0) + 1; return acc;
  }, { full_admin: 0, recruiter: 0, hr: 0, finance: 0 });

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Admin Users & Roles" }]}
        eyebrow="Administration"
        title="Admin Users & Roles"
        subtitle="Provision, suspend and assign roles to Rudlyn admin operators. Role permissions are enforced across the console."
        actions={
          <button onClick={() => setSheetOpen(true)}
            className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md hover:shadow-lg flex items-center gap-1.5"
            style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
            <Plus className="w-3.5 h-3.5" /> Invite admin
          </button>
        }
      />

      <Section>
        <KpiStrip items={[
          { label: "Total Admins",   value: String(allUsers.length), delta: `${allUsers.filter(u => u.status === "Active").length} active`, deltaTone: "up", icon: Users, accent: VIOLET },
          { label: "Full Admins",    value: String(counts.full_admin), delta: "Highest privilege", deltaTone: "flat", icon: ShieldCheck, accent: EMERALD },
          { label: "Recruiters",     value: String(counts.recruiter),  delta: "Talent acquisition", deltaTone: "flat", icon: KeyRound, accent: GOLD },
          { label: "HR + Finance",   value: String(counts.hr + counts.finance), delta: "Operations", deltaTone: "flat", icon: Activity, accent: NAVY },
        ]} />

        <Card title="Admin operators" subtitle="All users with access to the Rudlyn admin console">
          <table className="w-full text-[12.5px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">User</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Role</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Email</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Status</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Last Seen</th>
                <th className="px-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allUsers.map(u => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar initials={u.initials} accent={VIOLET} />
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          {u.name}
                          {u.isNew && <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9.5px] font-bold uppercase tracking-wider bg-violet-100 text-violet-700"><Sparkles className="w-2.5 h-2.5" /> New</span>}
                        </div>
                        <div className="text-[10.5px] text-slate-500">{u.designation} · {u.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3"><Pill color={ROLE_COLOR[u.role]}>{ADMIN_ROLE_LABELS[u.role]}</Pill></td>
                  <td className="px-3 py-3 font-mono text-[11.5px] text-slate-700">{u.email}</td>
                  <td className="px-3 py-3">
                    <Pill color={u.status === "Active" ? "emerald" : u.status === "Invited" ? "amber" : "rose"}>{u.status}</Pill>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{u.lastSeen}</td>
                  <td className="px-5 py-3 text-right"><button className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400"><MoreHorizontal className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="Role definitions" subtitle="What each admin role can access in this console">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-5">
            {(Object.keys(ADMIN_PERMS) as AdminRole[]).map(role => {
              const perms = ADMIN_PERMS[role];
              const isFull = perms.includes("*");
              return (
                <div key={role} className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100" style={{ background: VIOLET + "0F" }}>
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-slate-900 text-[13px]">{ADMIN_ROLE_LABELS[role]}</div>
                      <Pill color={ROLE_COLOR[role]}>{role}</Pill>
                    </div>
                  </div>
                  <div className="p-3 space-y-1.5">
                    {(isFull ? ["*"] : perms).map(p => (
                      <div key={p} className="flex items-center gap-2 text-[11.5px] text-slate-700">
                        <ShieldCheck className="w-3 h-3" style={{ color: EMERALD }} />
                        <span>{PERM_LABELS[p] ?? p}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </Section>

      <CreateAdminSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </div>
  );
}
