import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { HeartPulse, Calendar, Clock, FileText, IndianRupee, ShieldCheck, Users, Briefcase, Send, ChevronRight, Search, ClipboardCheck, MapPin, Mail, Phone } from "lucide-react";
import PageBanner, { StatCard, IMGS, B } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import {
  addHRServiceRequest, getHRServiceRequests, HR_SERVICE_EVENT,
  type HRServiceRequest,
} from "@/lib/hrServiceStore";

const MY_EMP = {
  empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
  designation: "Sr. Marketing Manager", client: "Horizon Foods",
};

const SERVICES = [
  { id: "leave-adj",   icon: Calendar,      title: "Leave & Attendance",  desc: "Adjust leave, regularise attendance, LOP reversal, comp-off.",        href: "/leave",          color: B.primary },
  { id: "letters",     icon: FileText,      title: "Letters & Documents", desc: "Employment, address proof, visa, salary, NOC, PF letters.",            href: "/documents",      color: "#7C3AED" },
  { id: "payroll",     icon: IndianRupee,   title: "Payroll Queries",     desc: "Tax queries, payslip clarifications, FBP, ESOP, Form 16.",            href: "/payroll",        color: "#059669" },
  { id: "benefits",    icon: ShieldCheck,   title: "Benefits & Insurance",desc: "Health insurance enrollment, dependents, claim assistance.",            href: "/benefits",       color: "#DC2626" },
  { id: "wellness",    icon: HeartPulse,    title: "Wellness & EAP",      desc: "Counselling, health checks, fitness reimbursements.",                  href: "/wellness",       color: "#0891B2" },
  { id: "transfer",    icon: MapPin,        title: "Transfer / Relocation", desc: "Internal transfers, relocation support, visa & travel assistance.",  href: "/travel",         color: B.gold },
  { id: "exit",        icon: Briefcase,     title: "Exit & Notice Period", desc: "Resignation, F&F, handover, alumni network onboarding.",              href: "/exit",           color: "#94a3b8" },
  { id: "policies",    icon: ClipboardCheck,title: "Policies & POSH",     desc: "Read policies, file POSH complaints, ethics escalation.",              href: "/policies",       color: "#7C3AED" },
];

const REQUEST_TYPES = ["Leave Adjustment", "Letter Request", "Payroll Query", "Benefits Enrollment", "Address Update", "Bank Update", "Transfer Request", "Other"];

export default function HRServices() {
  const { toast } = useToast();
  const [items, setItems] = useState<HRServiceRequest[]>(() => getHRServiceRequests(MY_EMP.empId));
  const [type, setType] = useState(REQUEST_TYPES[0]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [q, setQ] = useState("");

  const load = useCallback(() => setItems(getHRServiceRequests(MY_EMP.empId)), []);
  useEffect(() => {
    window.addEventListener(HR_SERVICE_EVENT, load);
    return () => window.removeEventListener(HR_SERVICE_EVENT, load);
  }, [load]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) { toast({ title: "Subject and details are required" }); return; }
    addHRServiceRequest({ ...MY_EMP, type, subject, body });
    setSubject(""); setBody(""); setType(REQUEST_TYPES[0]);
    toast({ title: "HR request raised", description: "You'll get an email confirmation within 1 hour. Tracking ID assigned." });
  };

  const filteredServices = SERVICES.filter(s => !q || (s.title + s.desc).toLowerCase().includes(q.toLowerCase()));

  const stats = [
    { label: "Open Requests",    value: items.filter(i => i.status !== "Closed").length, icon: Clock,        color: B.gold },
    { label: "Avg Resolution",   value: "1.4 days",                                       icon: ClipboardCheck, color: "#059669" },
    { label: "SLA Compliance",   value: "97%",                                            icon: ShieldCheck,  color: B.primary },
    { label: "Services Live",    value: SERVICES.length,                                  icon: HeartPulse,   color: "#7C3AED" },
  ];

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="HR Services" subtitle="One-stop hub for all your people-ops needs · 24h response · 1.4-day median resolution"
        image={IMGS.profile} badge={{ label: "People & Culture" }}
        actions={<div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/50" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search services..." className="pl-9 pr-4 py-2 rounded-xl text-[12px] font-medium text-white placeholder-white/40 border border-white/20 focus:outline-none backdrop-blur-sm" style={{ backgroundColor: "rgba(255,255,255,0.12)" }} /></div>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        {/* Dedicated HR Partner banner */}
        <div className="bg-white rounded-2xl border-2 shadow-sm p-5 flex flex-col md:flex-row items-start md:items-center gap-5"
          style={{ borderColor: "#7C3AED30" }}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-[18px] font-black shrink-0"
            style={{ background: "linear-gradient(135deg, #7C3AED, #9f5aed)" }}>NA</div>
          <div className="flex-1">
            <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full mb-1.5 inline-block"
              style={{ backgroundColor: "#7C3AED15", color: "#7C3AED" }}>Your Dedicated HR Partner</span>
            <p className="text-[16px] font-black text-slate-900">Neha Agarwal</p>
            <p className="text-[13px] text-slate-500">HR Business Partner · Rudlyn Technology</p>
            <p className="text-[11px] text-slate-400 mt-1">Available Mon–Fri · 10 AM – 6 PM IST · neha.agarwal@rudlyn.com</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <a href="mailto:neha.agarwal@rudlyn.com"
              className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-xl text-white"
              style={{ backgroundColor: "#7C3AED" }}>
              <Mail className="w-3.5 h-3.5" /> Email
            </a>
            <a href="tel:+919820044567"
              className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-xl border"
              style={{ borderColor: "#7C3AED30", color: "#7C3AED" }}>
              <Phone className="w-3.5 h-3.5" /> Call
            </a>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">{stats.map(s => <StatCard key={s.label} {...s} />)}</div>

        <FormCard title="What can we help you with?">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredServices.map(s => (
              <Link key={s.id} href={s.href}>
                <button className="w-full text-left p-4 rounded-2xl border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition-all group">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: s.color + "15" }}><s.icon className="w-5 h-5" style={{ color: s.color }} /></div>
                  <p className="text-[13px] font-black text-slate-800 mb-1 group-hover:text-[#0a579f]">{s.title}</p>
                  <p className="text-[11px] text-slate-500 leading-snug">{s.desc}</p>
                  <div className="flex items-center gap-1 mt-2 text-[11px] font-bold" style={{ color: s.color }}>Open <ChevronRight className="w-3 h-3" /></div>
                </button>
              </Link>
            ))}
            {filteredServices.length === 0 && <p className="col-span-4 text-center py-8 text-[12px] text-slate-400">No services match "{q}". Try the helpdesk for general queries.</p>}
          </div>
        </FormCard>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <FormCard title="Raise an HR request">
              <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Field label="Request type"><select value={type} onChange={e => setType(e.target.value)} className={inputCls}>{REQUEST_TYPES.map(t => <option key={t}>{t}</option>)}</select></Field>
                  <Field label="Subject" required><input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Brief subject line" className={inputCls} /></Field>
                </div>
                <Field label="Details" required><textarea value={body} onChange={e => setBody(e.target.value)} rows={4} placeholder="Tell us what you need, with dates and context. Attach proofs from the helpdesk if needed." className={inputCls} /></Field>
                <div className="flex gap-3"><PrimarySubmitBtn><span className="inline-flex items-center gap-1.5"><Send className="w-3.5 h-3.5" /> Submit Request</span></PrimarySubmitBtn><Link href="/helpdesk"><SecondaryBtn type="button">Open helpdesk →</SecondaryBtn></Link></div>
              </form>
            </FormCard>

            <div className="mt-6">
              <FormCard title="My recent HR requests">
                <div className="divide-y divide-slate-100">
                  {items.map(i => (
                    <div key={i.id} className="py-3 flex items-center gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[10px] font-bold text-slate-400">#{i.id}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: B.primary + "15", color: B.primary }}>{i.type}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            style={i.status === "Closed" ? { backgroundColor: "#05966915", color: "#059669" } : i.status === "In Review" ? { backgroundColor: B.gold + "20", color: "#92400e" } : { backgroundColor: "#cbd5e120", color: "#64748b" }}>{i.status}</span>
                        </div>
                        <p className="text-[13px] font-bold text-slate-800">{i.subject}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{i.submittedOn} · SLA {i.sla}</p>
                      </div>
                      <Link href="/helpdesk"><button className="text-[11px] font-bold text-slate-500 hover:text-[#0a579f]">View →</button></Link>
                    </div>
                  ))}
                </div>
              </FormCard>
            </div>
          </div>

          <div className="space-y-5">
            <FormCard title="Talk to HR">
              <div className="space-y-2">
                {[
                  { label: "HR Helpdesk",       sub: "General queries · 24h",         icon: Users,        color: B.primary, href: "/helpdesk" },
                  { label: "EAP Counselling",   sub: "Confidential · 24/7",            icon: HeartPulse,   color: "#7C3AED", href: "/wellness/eap" },
                  { label: "POSH Committee",    sub: "Confidential channel",           icon: ShieldCheck,  color: "#DC2626", href: "/policies" },
                  { label: "Learning Helpdesk", sub: "L&D · Courses · Sponsorship",   icon: Briefcase,    color: "#059669", href: "/learning" },
                ].map(c => (
                  <Link key={c.label} href={c.href}>
                    <button className="w-full flex items-center gap-3 p-3 rounded-xl border transition-all hover:shadow-sm text-left" style={{ backgroundColor: c.color + "08", borderColor: c.color + "25" }}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: c.color + "20" }}><c.icon className="w-4 h-4" style={{ color: c.color }} /></div>
                      <div className="flex-1"><p className="text-[12px] font-bold text-slate-800">{c.label}</p><p className="text-[10px] text-slate-500">{c.sub}</p></div>
                      <ChevronRight className="w-4 h-4 text-slate-300" />
                    </button>
                  </Link>
                ))}
              </div>
            </FormCard>
            <FormCard title="Service Level Agreements">
              <div className="space-y-2 text-[12px]">
                {[["Letter requests", "3 working days"], ["Payroll queries", "2 working days"], ["Address/bank updates", "1 working day"], ["Leave adjustments", "2 working days"], ["POSH escalations", "Same day acknowledgement"]].map(([k, v]) => (
                  <div key={k} className="flex justify-between"><span className="text-slate-500">{k}</span><span className="font-bold text-slate-700">{v}</span></div>
                ))}
              </div>
            </FormCard>
          </div>
        </div>
      </div>
    </div>
  );
}
