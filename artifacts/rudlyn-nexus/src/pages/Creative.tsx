import { useState } from "react";
import { Link } from "wouter";
import { Sparkles, Image as ImageIcon, Film, FileText, Palette, Plus, Search, Filter, Download, Star, Eye } from "lucide-react";
import PageBanner, { StatCard, B, IMGS, PrimaryBtn } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";
import { triggerDownload } from "@/lib/download";
import { useLocation } from "wouter";

type Asset = { id: number; name: string; kind: "Banner" | "Email" | "Video" | "Social"; brand: string; campaign: string; version: string; updated: string; preview: string; status: "Approved" | "In Review" | "Draft" };

const SEED: Asset[] = [
  { id: 1, name: "Diwali Hero Banner — Mumbai", kind: "Banner", brand: "Tanishq", campaign: "Diwali Festive 2026", version: "v3.2", updated: "May 8", preview: "https://images.unsplash.com/photo-1605196560547-b2f7281b7355?w=600&q=85", status: "Approved" },
  { id: 2, name: "Welcome Email — Premium",      kind: "Email",  brand: "HDFC Life", campaign: "Premium Onboarding", version: "v2.1", updated: "May 9", preview: "https://images.unsplash.com/photo-1633113217347-89be7406daa9?w=600&q=85", status: "In Review" },
  { id: 3, name: "Summer AC Reel — 15s",         kind: "Video",  brand: "Voltas",   campaign: "Ultra AC Summer",     version: "v1.4", updated: "May 7", preview: "https://images.unsplash.com/photo-1545569310-37938b4f7c2d?w=600&q=85", status: "Approved" },
  { id: 4, name: "Cart Recovery Push Banner",    kind: "Social", brand: "Myntra",   campaign: "Cart Abandonment",    version: "v1.0", updated: "May 10", preview: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&q=85", status: "Draft" },
  { id: 5, name: "Loyalty Tier Card — Diamond",  kind: "Banner", brand: "Tanishq", campaign: "Diamond Tier Promo",  version: "v2.0", updated: "May 6", preview: "https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=600&q=85", status: "Approved" },
  { id: 6, name: "Movie Voucher Email",          kind: "Email",  brand: "BookMyShow", campaign: "Win-Back 90d",      version: "v1.2", updated: "May 9", preview: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600&q=85", status: "In Review" },
];

const KIND_COLOR = { Banner: B.primary, Email: "#0891B2", Video: "#7C3AED", Social: "#D97706" };
const STATUS_COLOR = { Approved: "#059669", "In Review": "#D97706", Draft: "#94a3b8" };
const KIND_ICON = { Banner: ImageIcon, Email: FileText, Video: Film, Social: Sparkles };

export default function Creative() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [assets] = useState<Asset[]>(SEED);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<string>("All");
  const [briefOpen, setBriefOpen] = useState(false);
  const [brief, setBrief] = useState({ title: "", brand: "Tanishq", kind: "Banner", deadline: "", deliverables: "", notes: "" });

  const filtered = assets.filter(a => (kind === "All" || a.kind === kind) && (!q || a.name.toLowerCase().includes(q.toLowerCase()) || a.brand.toLowerCase().includes(q.toLowerCase()) || a.campaign.toLowerCase().includes(q.toLowerCase())));

  const submitBrief = () => {
    if (!brief.title || !brief.deadline) { toast({ title: "Add a title and deadline" }); return; }
    toast({ title: "Brief submitted to Creative Studio", description: brief.title + " · " + brief.brand });
    setBriefOpen(false); setBrief({ title: "", brand: "Tanishq", kind: "Banner", deadline: "", deliverables: "", notes: "" });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Creative Hub" subtitle="On-brand assets, version history and creative briefs across our brands and campaigns"
        image={IMGS.creative} variant="executive" badge={{ label: "Brand · Production", color: B.gold }}
        actions={<PrimaryBtn icon={Plus} onClick={() => setBriefOpen(true)}>New Brief</PrimaryBtn>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Asset Library"   value={assets.length}                                                     icon={Palette}    color={B.primary} sub="Active versions" />
          <StatCard label="In Review"       value={assets.filter(a => a.status === "In Review").length + " items"}    icon={Eye}        color="#D97706"  sub="Awaiting brand QA" />
          <StatCard label="Approved"        value={assets.filter(a => a.status === "Approved").length + " items"}     icon={Star}       color="#059669"  sub="Production-ready" />
          <StatCard label="Brand Kits"      value={"5 brands"}                                                         icon={Sparkles}   color="#7C3AED"  sub="Tanishq · HDFC · Voltas · Myntra · BMS" />
        </div>

        {briefOpen && (
          <FormCard title="New creative brief">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Brief title" required><input className={inputCls} value={brief.title} onChange={e => setBrief({ ...brief, title: e.target.value })} placeholder="e.g. Diwali Tier-1 Hero Banner Refresh" /></Field>
              <Field label="Brand">
                <select className={inputCls} value={brief.brand} onChange={e => setBrief({ ...brief, brand: e.target.value })}>{["Tanishq","HDFC Life","Voltas","Myntra","BookMyShow","MX Player"].map(b => <option key={b}>{b}</option>)}</select>
              </Field>
              <Field label="Asset type">
                <select className={inputCls} value={brief.kind} onChange={e => setBrief({ ...brief, kind: e.target.value })}>{["Banner","Email","Video","Social"].map(b => <option key={b}>{b}</option>)}</select>
              </Field>
              <Field label="Deadline" required><input type="date" className={inputCls} value={brief.deadline} onChange={e => setBrief({ ...brief, deadline: e.target.value })} /></Field>
              <Field label="Deliverables"><input className={inputCls} value={brief.deliverables} onChange={e => setBrief({ ...brief, deliverables: e.target.value })} placeholder="e.g. 3 sizes (1200x628, 1080x1080, 720x900)" /></Field>
              <Field label="Notes & references"><input className={inputCls} value={brief.notes} onChange={e => setBrief({ ...brief, notes: e.target.value })} placeholder="Tone, brand kit version, references…" /></Field>
            </div>
            <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-50">
              <SecondaryBtn onClick={() => setBriefOpen(false)}>Cancel</SecondaryBtn>
              <PrimarySubmitBtn onClick={submitBrief}>Submit brief</PrimarySubmitBtn>
            </div>
          </FormCard>
        )}

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="p-4 flex flex-wrap items-center gap-3 border-b border-slate-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search assets, brands or campaigns…" className="w-full pl-9 pr-3 py-2 text-[13px] border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#0a579f] focus:bg-white" />
            </div>
            <div className="flex items-center gap-2 text-[12px]">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              {["All","Banner","Email","Video","Social"].map(k => (
                <button key={k} onClick={() => setKind(k)} className="text-[11px] font-bold px-3 py-1.5 rounded-full border" style={kind === k ? { background: B.primary, color: "white", borderColor: B.primary } : { borderColor: "#e2e8f0", color: "#475569" }}>{k}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
            {filtered.map(a => {
              const Icon = KIND_ICON[a.kind];
              return (
                <div key={a.id} className="rounded-2xl border border-slate-100 hover:border-[#0a579f]/40 hover:shadow-md transition-all overflow-hidden bg-white">
                  <div className="aspect-video relative bg-slate-100" style={{ backgroundImage: "url(" + a.preview + ")", backgroundSize: "cover", backgroundPosition: "center" }}>
                    <span className="absolute top-2 left-2 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white" style={{ background: KIND_COLOR[a.kind] + "ee" }}><Icon className="w-3 h-3 inline mr-1 -mt-0.5" />{a.kind}</span>
                    <span className="absolute top-2 right-2 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: STATUS_COLOR[a.status] + "ee", color: "white" }}>{a.status}</span>
                  </div>
                  <div className="p-3">
                    <p className="text-[13px] font-black text-slate-800 truncate">{a.name}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">{a.brand} · {a.campaign}</p>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
                      <p className="text-[10px] text-slate-400 font-mono">{a.version} · {a.updated}</p>
                      <div className="flex gap-1">
                        <button onClick={() => setLocation("/documents/preview?doc=" + encodeURIComponent(a.name) + "&cat=" + encodeURIComponent(a.kind + " Asset"))} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500" title="Preview"><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => { triggerDownload((a.name.replace(/[^a-z0-9]+/gi, "-") + "-" + a.version + ".json"), JSON.stringify(a, null, 2), "application/json"); toast({ title: "Download started", description: a.name + " " + a.version }); }} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500" title="Download"><Download className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
