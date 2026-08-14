import { useState } from "react";
import { Link, useLocation } from "wouter";
import { FileText, Download, Eye, Search, Filter, FolderOpen, Award, Briefcase, IndianRupee, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";
import PageBanner, { StatCard, SectionCard, B } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { triggerDownload } from "@/lib/download";

const BANNER_IMG = "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1400&q=80&fit=crop";

type Doc = {
  id: number;
  name: string;
  category: string;
  type: string;
  date: string;
  size: string;
  status: "Available" | "Processing" | "Pending";
};

const ALL_DOCS: Doc[] = [
  { id: 1,  name: "Offer Letter — Rudlyn Technology",           category: "Employment",   type: "PDF", date: "Jan 15, 2022", size: "284 KB", status: "Available" },
  { id: 2,  name: "Appointment Letter",                         category: "Employment",   type: "PDF", date: "Feb 01, 2022", size: "310 KB", status: "Available" },
  { id: 3,  name: "Salary Revision Letter — FY 2024-25",       category: "Compensation", type: "PDF", date: "Apr 01, 2024", size: "180 KB", status: "Available" },
  { id: 4,  name: "Salary Revision Letter — FY 2023-24",       category: "Compensation", type: "PDF", date: "Apr 01, 2023", size: "174 KB", status: "Available" },
  { id: 5,  name: "Increment Letter — FY 2024-25",             category: "Compensation", type: "PDF", date: "Apr 01, 2024", size: "152 KB", status: "Available" },
  { id: 6,  name: "Form 16 — AY 2024-25",                      category: "Tax",          type: "PDF", date: "Jun 15, 2024", size: "420 KB", status: "Available" },
  { id: 7,  name: "Form 16 — AY 2023-24",                      category: "Tax",          type: "PDF", date: "Jun 15, 2023", size: "398 KB", status: "Available" },
  { id: 8,  name: "PAN Card (Employee Copy)",                   category: "Identity",     type: "PDF", date: "Jan 15, 2022", size: "95 KB",  status: "Available" },
  { id: 9,  name: "Experience Letter",                          category: "Employment",   type: "PDF", date: "On Request",   size: "—",      status: "Pending" },
  { id: 10, name: "NOC — Project Nexus Alpha",                  category: "Engagement",   type: "PDF", date: "May 01, 2024", size: "215 KB", status: "Available" },
  { id: 11, name: "Client NDA — Horizon Foods",                 category: "Engagement",   type: "PDF", date: "Jan 10, 2024", size: "560 KB", status: "Available" },
  { id: 12, name: "IT Asset Declaration Form",                  category: "IT",           type: "PDF", date: "Feb 01, 2022", size: "130 KB", status: "Available" },
  { id: 13, name: "PF UAN Allotment Letter",                    category: "Payroll",      type: "PDF", date: "Mar 01, 2022", size: "108 KB", status: "Available" },
  { id: 14, name: "ESOP Grant Letter",                          category: "Compensation", type: "PDF", date: "Jul 01, 2023", size: "340 KB", status: "Available" },
  { id: 15, name: "Background Verification Certificate",        category: "Employment",   type: "PDF", date: "Mar 15, 2022", size: "275 KB", status: "Available" },
  { id: 16, name: "Salary Certificate — Bank Requirement",     category: "Compensation", type: "PDF", date: "Processing",   size: "—",      status: "Processing" },
];

const CATEGORIES = ["All", "Employment", "Compensation", "Tax", "Identity", "Engagement", "Payroll", "IT"];

const CAT_ICONS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Employment: Briefcase, Compensation: IndianRupee, Tax: ShieldCheck, Identity: ShieldCheck,
  Engagement: Award, Payroll: IndianRupee, IT: ShieldCheck,
};

const CAT_COLORS: Record<string, string> = {
  Employment: B.primary, Compensation: "#059669", Tax: "#7C3AED",
  Identity: "#D97706", Engagement: "#0891B2", Payroll: "#059669", IT: "#DC2626",
};

const STATUS_COLOR: Record<string, string> = { Available: "#059669", Processing: "#D97706", Pending: "#94a3b8" };

export default function Documents() {
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const { toast } = useToast();

  const filtered = ALL_DOCS.filter(d =>
    (cat === "All" || d.category === cat) &&
    (!search || d.name.toLowerCase().includes(search.toLowerCase()))
  );

  // Derive every summary card from the list so the buckets always add up to Total.
  const available  = ALL_DOCS.filter(d => d.status === "Available").length;
  const processing = ALL_DOCS.filter(d => d.status === "Processing").length;
  const pending    = ALL_DOCS.filter(d => d.status === "Pending").length;

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="My Documents"
        subtitle="Offer letters · Salary revisions · Tax forms · NDAs · Engagement documents"
        image={BANNER_IMG}
        badge={{ label: "Document Vault" }}
      />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Documents" value={String(ALL_DOCS.length)} icon={FileText}     color={B.primary} sub="In your vault" />
          <StatCard label="Available"       value={String(available)}        icon={CheckCircle2} color="#059669"   sub="Ready to download" />
          <StatCard label="Processing"      value={String(processing)}       icon={Clock}        color="#D97706"   sub="Being prepared" />
          <StatCard label="On Request"      value={String(pending)}          icon={FolderOpen}   color="#7C3AED"   sub="Request to generate" />
        </div>

        {/* Filter + search bar */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search documents…"
              className="w-full pl-9 pr-4 py-2 text-[13px] border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#0a579f] focus:bg-white transition-colors"
            />
          </div>
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCat(c)}
                className="text-[11px] font-bold px-3 py-1.5 rounded-full border transition-all"
                style={cat === c
                  ? { backgroundColor: B.primary, color: "white", borderColor: B.primary }
                  : { backgroundColor: "white", color: "#64748b", borderColor: "#E2E8F0" }}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Document list */}
        <SectionCard title={`Documents (${filtered.length})`} icon={FileText}>
          <div className="divide-y divide-slate-50">
            {filtered.length === 0 ? (
              <div className="py-12 text-center">
                <FileText className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <p className="text-[13px] text-slate-400">No documents match your search</p>
              </div>
            ) : filtered.map(doc => {
              const Icon = CAT_ICONS[doc.category] ?? FileText;
              const catColor = CAT_COLORS[doc.category] ?? B.primary;
              const statusColor = STATUS_COLOR[doc.status];
              return (
                <div key={doc.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-slate-50/60 transition-colors group cursor-pointer"
                  onClick={e => {
                    if ((e.target as Element).closest("button, a")) return;
                    if (doc.status === "Available") navigate(`/documents/preview?doc=${encodeURIComponent(doc.name)}&cat=${encodeURIComponent(doc.category)}`);
                    else if (doc.status === "Pending") navigate(`/documents/request?doc=${encodeURIComponent(doc.name)}`);
                  }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: catColor + "12" }}>
                    <Icon className="w-4 h-4" style={{ color: catColor }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold text-slate-800 group-hover:text-[#0a579f] transition-colors">{doc.name}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: catColor + "12", color: catColor }}>{doc.category}</span>
                      <span className="text-[10px] text-slate-400">{doc.date}</span>
                      {doc.size !== "—" && <span className="text-[10px] text-slate-300">{doc.size}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: statusColor + "15", color: statusColor }}>{doc.status}</span>
                    {doc.status === "Available" && (
                      <>
                        <Link href={`/documents/preview?doc=${encodeURIComponent(doc.name)}&cat=${encodeURIComponent(doc.category)}`}>
                          <button className="p-2 rounded-lg border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50 transition-all" title="Preview">
                            <Eye className="w-3.5 h-3.5 text-slate-400 hover:text-[#0a579f]" />
                          </button>
                        </Link>
                        <button onClick={() => { triggerDownload(`Rudlyn-${doc.name.replace(/[^a-z0-9]+/gi,"-")}.txt`, `RUDLYN NEXUS — DOCUMENT\n\n${doc.name}\n${"=".repeat(doc.name.length)}\n\nCategory: ${doc.category}\nIssued: ${doc.date}\nSize: ${doc.size}\nDocument ID: DOC-${Date.now().toString(36).toUpperCase()}\n\nThis is your official copy of "${doc.name}". For audit, please retain this document.\n\n— Rudlyn People & Culture\n`); toast({ title: "Downloaded", description: doc.name }); }} className="p-2 rounded-lg border border-slate-200 hover:border-[#0a579f] hover:bg-blue-50 transition-all" title="Download">
                          <Download className="w-3.5 h-3.5 text-slate-400 hover:text-[#0a579f]" />
                        </button>
                      </>
                    )}
                    {doc.status === "Pending" && (
                      <Link href={`/documents/request?doc=${encodeURIComponent(doc.name)}`}>
                        <button
                          className="text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all hover:opacity-80"
                          style={{ backgroundColor: B.primary + "10", color: B.primary, borderColor: B.primary + "30" }}>
                          Request
                        </button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Request new doc */}
        <div className="rounded-2xl p-5 border border-dashed border-slate-300 bg-white flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "12" }}>
            <FileText className="w-5 h-5" style={{ color: B.primary }} />
          </div>
          <div className="flex-1">
            <p className="text-[13px] font-bold text-slate-800">Can't find a document?</p>
            <p className="text-[11px] text-slate-500">Request a new document (e.g. Experience Letter, Salary Certificate) through HR Services.</p>
          </div>
          <Link href="/documents/request">
            <button
              className="text-[12px] font-bold px-4 py-2 rounded-xl transition-all hover:opacity-80 shrink-0 text-white"
              style={{ backgroundColor: B.primary }}>
              Request Document
            </button>
          </Link>
        </div>

      </div>
    </div>
  );
}
