import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import {
  Plane, Globe, Calendar, FileText, Clock, CheckCircle2,
  AlertTriangle, ArrowRight, MapPin, User, Briefcase,
  ChevronRight, Shield, Building2, Upload, IndianRupee,
  Stamp, Navigation,
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import {
  addTravelRequest, getTravelRequests, TRAVEL_EVENT, type TravelRequest,
} from "@/lib/travelRequestStore";

const MY_EMP = {
  empId: "RUD-2024-0847", empName: "Arjun Patra", empInitials: "AP",
  designation: "Sr. Marketing Manager", client: "Horizon Foods",
};

const DESTINATIONS_RECENT = ["London, UK", "Singapore", "Bangalore", "Delhi", "Hyderabad", "Dubai, UAE"];

const VISA_DOCS: Record<string, string[]> = {
  "UK": ["Valid passport (6+ months)", "Offer letter / business invitation", "Bank statement (3 months)", "Accommodation proof", "Travel insurance"],
  "USA": ["Valid passport (6+ months)", "DS-160 form", "Interview appointment letter", "Pay stubs (3 months)", "Employment verification letter"],
  "Singapore": ["Valid passport (6+ months)", "Employment pass copy", "Hotel booking", "Return ticket"],
  "UAE": ["Valid passport (6+ months)", "Hotel booking", "Bank statement", "Return flight ticket"],
};

const TRAVEL_POLICY = [
  { rule: "Economy class for flights under 6 hours", icon: Plane },
  { rule: "Business class allowed for 6h+ international flights", icon: Plane },
  { rule: "Hotel budget: ₹8,000/night domestic · ₹15,000 international", icon: Building2 },
  { rule: "Per diem: ₹1,500/day domestic · ₹4,000 international", icon: IndianRupee },
  { rule: "Visa fees reimbursed via Expenses module", icon: Stamp },
  { rule: "Travel insurance mandatory for all international trips", icon: Shield },
];

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  Approved:  { bg: "#D1FAE5", text: "#059669" },
  "In Review": { bg: "#FEF3C7", text: "#D97706" },
  Pending:   { bg: "#DBEAFE", text: "#2563EB" },
  Completed: { bg: "#F1F5F9", text: "#64748B" },
};

export default function TravelVisa() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<TravelRequest[]>(() => getTravelRequests(MY_EMP.empId));
  const [tab, setTab] = useState<"request" | "visa" | "history">("request");
  const [form, setForm] = useState({
    type: "Domestic" as "Domestic" | "International",
    destination: "", depart: "", ret: "", purpose: "", bookingNeeded: true,
    hotelNeeded: true, visaNeeded: false, country: "UK",
  });

  const load = useCallback(() => setRequests(getTravelRequests(MY_EMP.empId)), []);
  useEffect(() => {
    window.addEventListener(TRAVEL_EVENT, load);
    return () => window.removeEventListener(TRAVEL_EVENT, load);
  }, [load]);

  const update = (k: keyof typeof form, v: string | boolean) =>
    setForm(f => ({ ...f, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.destination || !form.depart || !form.purpose) {
      toast({ title: "Fill in all required fields" }); return;
    }
    const req = addTravelRequest({
      ...MY_EMP,
      tripType: form.type,
      destination: form.destination,
      departDate: form.depart,
      returnDate: form.ret,
      purpose: form.purpose,
      visaRequired: form.visaNeeded,
      bookingNeeded: form.bookingNeeded,
      hotelNeeded: form.hotelNeeded,
    });
    setForm(f => ({ ...f, destination: "", depart: "", ret: "", purpose: "" }));
    toast({ title: `Travel request ${req.id} raised`, description: "Your manager will review within 24 hours" });
    setTab("history");
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Travel & Visa"
        subtitle="Request business travel · Track visa applications · View travel policy · Manage bookings"
        image={IMGS.projects}
        badge={{ label: "Travel Management" }}
        actions={
          <button
            onClick={() => setTab("request")}
            className="flex items-center gap-1.5 text-[11px] font-bold text-white/80 hover:text-white px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 transition-all"
          >
            <Plane className="w-3.5 h-3.5" /> New Travel Request
          </button>
        }
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Active Requests" value={String(requests.filter(r => r.status !== "Completed").length)} icon={Navigation} color={B.primary}  sub="Pending or in review" />
          <StatCard label="Trips This Year" value="3"   icon={Globe}        color="#059669" sub="2 domestic · 1 international" />
          <StatCard label="Visa Approved"   value="1"   icon={Stamp}        color="#7C3AED" sub="UK business visa · Valid" />
          <StatCard label="Travel Budget"   value="82%" icon={IndianRupee}  color="#D97706" sub="of FY26 utilised" />
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {(["request", "visa", "history"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="text-[12px] font-bold px-4 py-2 rounded-xl border-2 transition-all capitalize"
              style={tab === t
                ? { borderColor: B.primary, backgroundColor: B.primary, color: "white" }
                : { borderColor: "#e2e8f0", backgroundColor: "white", color: "#64748b" }}>
              {t === "request" ? "New Request" : t === "visa" ? "Visa Assistance" : "My Travel History"}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">

            {/* New Request */}
            {tab === "request" && (
              <FormCard title="Create Travel Request">
                <form onSubmit={submit} className="space-y-5">
                  {/* Type */}
                  <div className="grid grid-cols-2 gap-3">
                    {(["Domestic", "International"] as const).map(t => (
                      <button key={t} type="button" onClick={() => { update("type", t); if (t === "Domestic") update("visaNeeded", false); }}
                        className="p-4 rounded-xl border-2 text-left transition-all"
                        style={form.type === t
                          ? { borderColor: B.primary, backgroundColor: B.primary + "0D" }
                          : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                        {t === "Domestic"
                          ? <Building2 className="w-5 h-5 mb-2" style={{ color: form.type === t ? B.primary : "#94a3b8" }} />
                          : <Globe     className="w-5 h-5 mb-2" style={{ color: form.type === t ? B.primary : "#94a3b8" }} />}
                        <p className="text-[13px] font-black text-slate-800">{t}</p>
                        <p className="text-[10.5px] text-slate-400 mt-0.5">
                          {t === "Domestic" ? "Within India" : "Cross-border · Visa may be required"}
                        </p>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Field label="Destination city / country" required>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                          <input value={form.destination} onChange={e => update("destination", e.target.value)}
                            placeholder="e.g. London, UK or Bangalore" className={`${inputCls} pl-10`} list="dest-list" />
                          <datalist id="dest-list">
                            {DESTINATIONS_RECENT.map(d => <option key={d} value={d} />)}
                          </datalist>
                        </div>
                      </Field>
                    </div>
                    <Field label="Departure date" required>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input type="date" value={form.depart} onChange={e => update("depart", e.target.value)} className={`${inputCls} pl-10`} />
                      </div>
                    </Field>
                    <Field label="Return date">
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input type="date" value={form.ret} onChange={e => update("ret", e.target.value)} className={`${inputCls} pl-10`} />
                      </div>
                    </Field>
                    <div className="md:col-span-2">
                      <Field label="Purpose of travel" required>
                        <textarea value={form.purpose} onChange={e => update("purpose", e.target.value)}
                          rows={3} className={inputCls}
                          placeholder="Describe the business purpose — e.g. Client QBR, project kick-off, conference attendance" />
                      </Field>
                    </div>
                  </div>

                  {/* Booking options */}
                  <div className="space-y-2">
                    <p className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500">Booking assistance needed</p>
                    <div className="flex flex-wrap gap-3">
                      {[
                        { key: "bookingNeeded", label: "Flight booking" },
                        { key: "hotelNeeded",   label: "Hotel booking" },
                        { key: "visaNeeded",    label: "Visa assistance", disabled: form.type === "Domestic" },
                      ].map(o => (
                        <label key={o.key}
                          className={`flex items-center gap-2 text-[12px] font-semibold cursor-pointer px-3 py-2 rounded-xl border transition-all ${(o as any).disabled ? "opacity-40 cursor-not-allowed" : "hover:border-[#0a579f]"}`}
                          style={(form as any)[o.key] && !(o as any).disabled ? { borderColor: B.primary, backgroundColor: B.primary + "0D", color: B.primary } : { borderColor: "#e2e8f0", color: "#64748b" }}>
                          <input type="checkbox" checked={(form as any)[o.key]} disabled={(o as any).disabled}
                            onChange={e => update(o.key as any, e.target.checked)} className="accent-[#0a579f]" />
                          {o.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end pt-2 border-t border-slate-100">
                    <SecondaryBtn onClick={() => setTab("history")}>Cancel</SecondaryBtn>
                    <PrimarySubmitBtn onClick={() => submit({ preventDefault: () => {} } as React.FormEvent)}>
                      <span className="inline-flex items-center gap-1.5">
                        <Plane className="w-3.5 h-3.5" /> Submit Request
                      </span>
                    </PrimarySubmitBtn>
                  </div>
                </form>
              </FormCard>
            )}

            {/* Visa Assistance */}
            {tab === "visa" && (
              <div className="space-y-5">
                <FormCard title="Visa Checklist by Country">
                  <div className="mb-4">
                    <Field label="Select destination country">
                      <select value={form.country} onChange={e => update("country", e.target.value)} className={inputCls}>
                        {Object.keys(VISA_DOCS).map(c => <option key={c}>{c}</option>)}
                      </select>
                    </Field>
                  </div>
                  <div className="space-y-2">
                    {(VISA_DOCS[form.country] || []).map((doc, i) => (
                      <div key={i} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="text-[12.5px] font-semibold text-slate-700">{doc}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-[11.5px] text-slate-500">
                      Processing time varies: UK 15–20 days · USA 30–45 days · Singapore 5–7 days · UAE 3–5 days.
                      Start your application at least 4 weeks before travel.
                    </p>
                  </div>
                </FormCard>

                <FormCard title="Upload Visa Documents">
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-[#0a579f] transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-[13px] font-semibold text-slate-600">Drag & drop or click to upload documents</p>
                    <p className="text-[11px] text-slate-400 mt-1">PDF, JPG up to 10 MB each · Multiple files allowed</p>
                    <button className="mt-3 text-[11px] font-bold px-4 py-2 rounded-xl text-white" style={{ backgroundColor: B.primary }}>
                      Choose Files
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-3">
                    HR will review and coordinate with the travel desk within 2 working days.
                    Contact: <span className="font-bold text-slate-600">travel@rudlyn.com</span> · Ext. 1300
                  </p>
                </FormCard>
              </div>
            )}

            {/* History */}
            {tab === "history" && (
              <FormCard title="My Travel History">
                <div className="divide-y divide-slate-50">
                  {requests.map(r => {
                    const sc = STATUS_COLOR[r.status];
                    return (
                      <div key={r.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0 group hover:bg-slate-50/50 rounded-xl px-2 -mx-2 transition-colors">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: r.tripType === "International" ? "#7C3AED18" : B.primary + "12" }}>
                          {r.tripType === "International" ? <Globe className="w-5 h-5 text-violet-600" /> : <Plane className="w-5 h-5" style={{ color: B.primary }} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="text-[10.5px] font-mono font-bold text-slate-400">{r.id}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: sc.bg, color: sc.text }}>{r.status}</span>
                            {r.visaRequired && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-700">Visa</span>}
                          </div>
                          <p className="text-[13.5px] font-bold text-slate-800">{r.destination}</p>
                          <p className="text-[12px] text-slate-500 mt-0.5">{r.purpose}</p>
                          <div className="flex items-center gap-3 mt-1.5 text-[10.5px] text-slate-400 flex-wrap">
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {r.departDate}{r.returnDate ? ` → ${r.returnDate}` : ""}</span>
                            <span className="flex items-center gap-1"><IndianRupee className="w-3 h-3" /> {r.estimatedBudget ?? "TBD"}</span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#0a579f] shrink-0 mt-1 transition-colors" />
                      </div>
                    );
                  })}
                </div>
              </FormCard>
            )}
          </div>

          {/* Right rail */}
          <div className="space-y-5">

            {/* Travel policy */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-4 h-4" style={{ color: B.gold }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Travel Policy</h3>
              </div>
              <div className="space-y-2.5">
                {TRAVEL_POLICY.map((p, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: B.primary + "10" }}>
                      <p.icon className="w-3 h-3" style={{ color: B.primary }} />
                    </div>
                    <p className="text-[12px] text-slate-600 leading-snug">{p.rule}</p>
                  </div>
                ))}
              </div>
              <Link href="/policies">
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-bold cursor-pointer hover:underline" style={{ color: B.primary }}>
                  Full travel policy <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            </div>

            {/* Contacts */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <User className="w-4 h-4" style={{ color: B.primary }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Travel Desk</h3>
              </div>
              <div className="space-y-3 text-[12px]">
                {[
                  { label: "Travel Coordinator", value: "Kavitha Nair", sub: "kavitha.nair@rudlyn.com" },
                  { label: "Visa Support",        value: "Admin Team",  sub: "travel@rudlyn.com" },
                  { label: "Emergency Line",      value: "Ext. 1300",   sub: "24 × 7 for international" },
                  { label: "Manager (Approver)",  value: "Priya Menon", sub: "SLA: 24 hours" },
                ].map(c => (
                  <div key={c.label} className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{c.label}</span>
                    <span className="font-bold text-slate-700">{c.value}</span>
                    <span className="text-slate-400">{c.sub}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick links */}
            <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-3">Related Links</p>
              {[
                { label: "Raise Reimbursement",  href: "/reimbursements/new", icon: IndianRupee },
                { label: "HR Services",          href: "/hr-services",        icon: Briefcase },
                { label: "Leave Request",        href: "/leave/new",          icon: Calendar },
                { label: "Helpdesk Ticket",      href: "/helpdesk/new",       icon: FileText },
              ].map(l => (
                <Link key={l.href} href={l.href}>
                  <div className="flex items-center gap-2 py-2 hover:bg-white/10 rounded-lg px-1 -mx-1 transition-colors cursor-pointer group">
                    <l.icon className="w-3.5 h-3.5 text-white/60 group-hover:text-white transition-colors" />
                    <span className="text-[12px] text-white/75 group-hover:text-white transition-colors flex-1">{l.label}</span>
                    <ArrowRight className="w-3 h-3 text-white/30 group-hover:text-white transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
