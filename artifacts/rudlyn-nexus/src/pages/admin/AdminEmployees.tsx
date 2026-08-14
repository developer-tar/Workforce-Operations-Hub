import { useEffect, useMemo, useState } from "react";
import { useSearch } from "wouter";
import { Users, UserPlus, Filter, Download, Search, MoreHorizontal, Activity, IndianRupee, Sparkles, X, Mail, Phone, MapPin, Briefcase } from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Avatar, Section, VIOLET, EMERALD, GOLD, NAVY } from "./_shared";
import { CreateEmployeeSheet } from "@/components/admin/CreateAccountSheet";
import { useAccountStore } from "@/lib/accountStore";

type Emp = {
  id: string; name: string; initials: string; designation: string; level: string;
  client: string; location: string; status: "Active" | "On Leave" | "Notice" | "Onboarding";
  ctc: string; tenure: string; rating: number;
};

const EMPLOYEES: Emp[] = [
  { id: "RUD-2024-0847", name: "Arjun Patra",       initials: "AP", designation: "Sr. Marketing Manager",  level: "L5", client: "Horizon Foods", location: "Mumbai",     status: "Active",     ctc: "₹38.5L", tenure: "2y 4m", rating: 4.6 },
  { id: "RUD-2023-0512", name: "Priya Sharma",      initials: "PS", designation: "Performance Marketing Lead", level: "L4", client: "Horizon Foods", location: "Bengaluru",  status: "Active",     ctc: "₹28.2L", tenure: "3y 1m", rating: 4.8 },
  { id: "RUD-2024-1108", name: "Riya Mehta",        initials: "RM", designation: "Brand Strategist",       level: "L4", client: "Tanishq",         location: "Bengaluru",  status: "Active",     ctc: "₹26.0L", tenure: "1y 8m", rating: 4.5 },
  { id: "RUD-2025-0033", name: "Karthik Iyer",      initials: "KI", designation: "MarTech Engineer",       level: "L5", client: "Maruti Suzuki",   location: "Gurugram",   status: "Onboarding", ctc: "₹42.0L", tenure: "0y 2w", rating: 0   },
  { id: "RUD-2022-0411", name: "Anita Rao",         initials: "AR", designation: "CRM Lead",               level: "L4", client: "Zomato",          location: "Bengaluru",  status: "Active",     ctc: "₹32.8L", tenure: "4y 0m", rating: 4.7 },
  { id: "RUD-2023-0888", name: "Sandeep Kulkarni",  initials: "SK", designation: "Sr. Data Analyst",       level: "L4", client: "Tata 1mg",        location: "Pune",       status: "On Leave",   ctc: "₹29.5L", tenure: "2y 6m", rating: 4.4 },
  { id: "RUD-2021-0156", name: "Megha Joshi",       initials: "MJ", designation: "Creative Director",      level: "L6", client: "HDFC Bank",       location: "Mumbai",     status: "Active",     ctc: "₹56.0L", tenure: "5y 2m", rating: 4.9 },
  { id: "RUD-2024-0501", name: "Rohan Bhattacharya",initials: "RB", designation: "SEO & Content Lead",     level: "L4", client: "Maruti Suzuki",   location: "Gurugram",   status: "Active",     ctc: "₹27.0L", tenure: "1y 0m", rating: 4.3 },
  { id: "RUD-2025-0233", name: "Sneha Reddy",       initials: "SR", designation: "Sr. Data Analyst",       level: "L4", client: "Horizon Foods",   location: "Hyderabad",  status: "Active",     ctc: "₹24.0L", tenure: "1y 3m", rating: 4.5 },
  { id: "RUD-2024-1102", name: "Karan Mehta",       initials: "KM", designation: "Sr. UI/UX Designer",     level: "L4", client: "Horizon Foods",   location: "Pune",       status: "Active",     ctc: "₹24.0L", tenure: "1y 8m", rating: 4.6 },
  { id: "RUD-2023-0891", name: "Vikram Singhania",  initials: "VS", designation: "Sr. Copywriter",         level: "L4", client: "Horizon Foods",   location: "Delhi NCR",  status: "On Leave",   ctc: "₹24.0L", tenure: "2y 6m", rating: 4.3 },
  { id: "RUD-2024-0455", name: "Neha Iyer",         initials: "NI", designation: "Social Media Manager",   level: "L3", client: "Horizon Foods",   location: "Chennai",    status: "Active",     ctc: "₹14.0L", tenure: "0y 9m", rating: 4.1 },
  { id: "RUD-2025-0418", name: "Rohan Khanna",      initials: "RK", designation: "MarTech Engineer",       level: "L4", client: "Horizon Foods",   location: "Bengaluru",  status: "Active",     ctc: "₹24.0L", tenure: "1y 1m", rating: 4.5 },
  { id: "RUD-2023-0277", name: "Ananya Nair",       initials: "AN", designation: "Sr. Brand Strategist",   level: "L5", client: "Horizon Foods",   location: "Mumbai",     status: "Active",     ctc: "₹35.0L", tenure: "3y 0m", rating: 4.9 },
  { id: "RUD-2022-0712", name: "Vikram Nair",       initials: "VN", designation: "Growth PM",              level: "L5", client: "Tanishq",         location: "Mumbai",     status: "Active",     ctc: "₹40.0L", tenure: "3y 5m", rating: 4.6 },
];

const STATUS_COLORS: Record<Emp["status"], "emerald" | "amber" | "rose" | "violet"> = {
  "Active": "emerald", "Onboarding": "violet", "On Leave": "amber", "Notice": "rose",
};

const MANAGER_MAP: Record<string, string> = {
  "Horizon Foods": "Priya Menon", "Tata 1mg": "Priya Menon", "HDFC Bank": "Rajesh Iyer",
  "Tanishq": "Priya Kapoor", "Maruti Suzuki": "Anita Menon", "Zomato": "Client VP",
};

export default function AdminEmployees() {
  const search = useSearch();
  const urlQ = new URLSearchParams(search).get("q") ?? "";
  const [q, setQ] = useState(urlQ);
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Sync the local search box whenever the URL query param changes
  // (e.g. header search navigates to /admin/employees?q=…).
  useEffect(() => {
    setQ(urlQ);
  }, [urlQ]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<(Emp & { isNew?: boolean }) | null>(null);
  const store = useAccountStore();

  const dynamicAsEmps: (Emp & { isNew?: boolean })[] = store.employees.map(d => ({
    id: d.empId, name: d.name, initials: d.initials, designation: d.designation, level: d.level,
    client: d.client, location: d.location, status: d.status, ctc: d.ctc, tenure: "New", rating: 0, isNew: true,
  }));

  const allEmployees: (Emp & { isNew?: boolean })[] = [...dynamicAsEmps, ...EMPLOYEES];

  const filtered = useMemo(() => {
    const lq = q.trim().toLowerCase();
    return allEmployees.filter(e =>
      (statusFilter === "All" || e.status === statusFilter) &&
      (!lq || e.name.toLowerCase().includes(lq) || e.id.toLowerCase().includes(lq) ||
       e.client.toLowerCase().includes(lq) || e.designation.toLowerCase().includes(lq))
    );
  }, [q, statusFilter, allEmployees]);

  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Designation", "Level", "Client", "Location", "Status", "CTC", "Tenure", "Rating"];
    const rows = filtered.map(e => [
      e.id, e.name, e.designation, e.level, e.client, e.location, e.status, e.ctc, e.tenure,
      e.rating > 0 ? String(e.rating) : "—",
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `rudlyn-employees-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Employees" }]}
        eyebrow="Workforce"
        title="Employees"
        subtitle="Search, filter and manage all 8,412 Rudlyn FTEs across 248 client engagements."
        actions={
          <>
            <button onClick={handleExportCSV}
              className="px-3 py-2 text-[12px] font-semibold rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-slate-700 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button onClick={() => setSheetOpen(true)}
              className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md hover:shadow-lg flex items-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${VIOLET}, #ec4899)` }}>
              <UserPlus className="w-3.5 h-3.5" /> Add employee
            </button>
          </>
        }
      />

      <Section>
        <KpiStrip items={[
          { label: "Total FTEs",     value: "8,412",  delta: "+47 MoM",  deltaTone: "up",   icon: Users,       accent: VIOLET },
          { label: "Active",         value: "8,089",  delta: "96.2%",    deltaTone: "flat", icon: Activity,    accent: EMERALD },
          { label: "Onboarding",     value: "184",    delta: "23 this week", deltaTone: "up", icon: UserPlus,    accent: GOLD },
          { label: "Avg CTC (L4)",   value: "₹28.4L", delta: "+6.2% YoY",deltaTone: "up",   icon: IndianRupee, accent: NAVY },
        ]} />

        <Card>
          <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-100">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name, ID, client, designation…"
                className="w-full pl-9 pr-3 py-2 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-400 focus:outline-none" />
            </div>
            <div className="flex items-center gap-1.5">
              {["All", "Active", "Onboarding", "On Leave", "Notice"].map(s => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-[11.5px] font-bold transition-colors ${
                    statusFilter === s ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}>{s}</button>
              ))}
            </div>
          </div>

          <table className="w-full text-[12.5px]">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="text-left px-5 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Employee</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Designation</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Client</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Location</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Status</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">CTC</th>
                <th className="text-left px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Tenure</th>
                <th className="text-right px-3 py-2.5 font-bold uppercase tracking-wider text-[10.5px]">Rating</th>
                <th className="px-5 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(e => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar initials={e.initials} />
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          {e.name}
                          {e.isNew && <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9.5px] font-bold uppercase tracking-wider bg-violet-100 text-violet-700"><Sparkles className="w-2.5 h-2.5" /> New</span>}
                        </div>
                        <div className="text-[10.5px] font-mono text-slate-500">{e.id} · {e.level}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-slate-700">{e.designation}</td>
                  <td className="px-3 py-3 text-slate-700 font-medium">{e.client}</td>
                  <td className="px-3 py-3 text-slate-600">{e.location}</td>
                  <td className="px-3 py-3"><Pill color={STATUS_COLORS[e.status]}>{e.status}</Pill></td>
                  <td className="px-3 py-3 text-right font-semibold text-slate-900">{e.ctc}</td>
                  <td className="px-3 py-3 text-slate-600">{e.tenure}</td>
                  <td className="px-3 py-3 text-right font-bold text-slate-900">{e.rating > 0 ? `${e.rating} ★` : "—"}</td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => setSelectedEmp(e)}
                      className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-5 py-8 text-center text-slate-400 text-[12px]">No employees match your filters.</td></tr>
              )}
            </tbody>
          </table>
          <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 text-[11.5px] text-slate-500">
            <span>Showing {filtered.length} of {allEmployees.length} on this page · {(8412 + store.employees.length).toLocaleString("en-IN")} total{store.employees.length > 0 && ` · ${store.employees.length} created via this console`}</span>
            <div className="flex items-center gap-1">
              <button className="px-2 py-1 rounded hover:bg-slate-100">‹ Prev</button>
              <span className="px-2">Page 1 of 842</span>
              <button className="px-2 py-1 rounded hover:bg-slate-100">Next ›</button>
            </div>
          </div>
        </Card>
      </Section>

      <CreateEmployeeSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />

      {/* ── Employee detail panel ── */}
      {selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end"
          style={{ backgroundColor: "rgba(15,23,42,0.4)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedEmp(null); }}>
          <div className="w-full max-w-[400px] bg-white h-full flex flex-col shadow-2xl">
            <div className="px-6 py-5 border-b border-slate-100 shrink-0"
              style={{ background: `linear-gradient(135deg, ${VIOLET}12, white)` }}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-[15px] text-white shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${VIOLET}, #ec4899)` }}>
                    {selectedEmp.initials}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-black text-slate-900">{selectedEmp.name}</h3>
                    <p className="text-[12px] text-slate-500 mt-0.5">{selectedEmp.designation} · {selectedEmp.level}</p>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">{selectedEmp.id}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedEmp(null)} className="p-1.5 rounded-lg hover:bg-slate-100 shrink-0">
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>
              <div className="mt-3">
                <Pill color={STATUS_COLORS[selectedEmp.status]}>{selectedEmp.status}</Pill>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4 text-[12.5px]">
                <div className="flex items-start gap-2">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                  <div><p className="text-[10px] font-bold text-slate-400 uppercase">Client</p><p className="font-bold text-slate-700 mt-0.5">{selectedEmp.client}</p></div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                  <div><p className="text-[10px] font-bold text-slate-400 uppercase">Location</p><p className="font-bold text-slate-700 mt-0.5">{selectedEmp.location}</p></div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">CTC</p>
                  <p className="font-black text-slate-900">{selectedEmp.ctc}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Tenure</p>
                  <p className="font-bold text-slate-700">{selectedEmp.tenure}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Rating</p>
                  <p className="font-bold text-slate-700">{selectedEmp.rating > 0 ? `${selectedEmp.rating} ★` : "—"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-0.5">Manager</p>
                  <p className="font-bold text-slate-700">{MANAGER_MAP[selectedEmp.client] || "Priya Menon"}</p>
                </div>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => { window.open(`mailto:${selectedEmp.name.toLowerCase().replace(" ", ".")}@rudlyntech.com`); }}
                  className="w-full py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2">
                  <Mail className="w-3.5 h-3.5" /> Send Email
                </button>
                <button
                  onClick={() => {
                    const csv = `"ID","Name","Designation","Level","Client","Location","Status","CTC","Tenure","Rating"\n"${selectedEmp.id}","${selectedEmp.name}","${selectedEmp.designation}","${selectedEmp.level}","${selectedEmp.client}","${selectedEmp.location}","${selectedEmp.status}","${selectedEmp.ctc}","${selectedEmp.tenure}","${selectedEmp.rating > 0 ? selectedEmp.rating : "—"}"`;
                    const blob = new Blob([csv], { type: "text/csv" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a"); a.href = url; a.download = `${selectedEmp.id}.csv`; a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="w-full py-2.5 text-[12.5px] font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2">
                  <Download className="w-3.5 h-3.5" /> Export Profile
                </button>
                {selectedEmp.status === "Active" && (
                  <button
                    onClick={() => { window.location.href = "/admin/salaries"; }}
                    className="w-full py-2.5 text-[12.5px] font-bold rounded-xl text-white flex items-center justify-center gap-2"
                    style={{ background: `linear-gradient(135deg, ${VIOLET}, #ec4899)` }}>
                    <IndianRupee className="w-3.5 h-3.5" /> View Salary Details
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
