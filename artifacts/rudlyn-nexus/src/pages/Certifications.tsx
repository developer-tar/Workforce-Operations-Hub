import { Link } from "wouter";

import { fmtDate } from "@/lib/dateUtils";
import { Award, ExternalLink, Shield, Clock, CheckCircle2, AlertTriangle, Plus, BarChart3, Star, Zap } from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { PrimaryBtn } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

// ── Marketing-domain credentials for a Sr. Marketing Manager (L5) ─────────────
// Statuses are DERIVED from expiryDate vs the real current date (see certStatus),
// not stored — so the badges and header stats always stay consistent.
type CertSeed = { id: number; name: string; provider: string; issuedDate: string; expiryDate: string | null };

const CERT_SEED: CertSeed[] = [
  { id: 1, name: "Salesforce Marketing Cloud Consultant", provider: "Salesforce",          issuedDate: "2024-05-15", expiryDate: "2027-05-15" },
  { id: 2, name: "Google Ads Search Certification",       provider: "Google Skillshop",     issuedDate: "2025-09-10", expiryDate: "2026-09-10" },
  { id: 3, name: "Meta Certified Marketing Science Pro",  provider: "Meta Blueprint",       issuedDate: "2024-02-20", expiryDate: "2026-02-20" },
  { id: 4, name: "Google Analytics 4 (GA4) Certification",provider: "Google Skillshop",     issuedDate: "2023-06-01", expiryDate: "2025-06-01" },
  { id: 5, name: "HubSpot Marketing Software Certified",  provider: "HubSpot Academy",       issuedDate: "2025-03-12", expiryDate: "2027-03-12" },
  { id: 6, name: "DV360 — Display & Video 360 Certified", provider: "Google Skillshop",     issuedDate: "2022-04-18", expiryDate: "2024-04-18" },
];

const CERT_IMAGES: Record<string, string> = {
  Salesforce: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&q=80",
  Google:     "https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?w=300&q=80",
  Meta:       "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=300&q=80",
  HubSpot:    "https://images.unsplash.com/photo-1552664730-d307ca884978?w=300&q=80",
  Analytics:  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=300&q=80",
  Default:    "https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=300&q=80",
};

const INDUSTRY_BENCH = [
  { skill: "Paid Media (Ads)", you: 3, avg: 1.4, color: B.primary },
  { skill: "MarTech / CRM",    you: 2, avg: 0.9, color: "#059669" },
  { skill: "Analytics",        you: 1, avg: 0.7, color: "#D97706" },
  { skill: "Brand & Social",   you: 1, avg: 0.6, color: "#DC2626" },
];

const TIMELINE = [
  { year: 2022, cert: "DV360 — Display & Video 360",        provider: "Google" },
  { year: 2023, cert: "Google Analytics 4 (GA4)",           provider: "Google" },
  { year: 2024, cert: "Salesforce Marketing Cloud Consultant", provider: "Salesforce" },
  { year: 2024, cert: "Meta Certified Marketing Science Pro",  provider: "Meta" },
  { year: 2025, cert: "HubSpot Marketing Software",         provider: "HubSpot" },
];

function getCertBg(name: string) {
  if (name?.includes("Salesforce")) return CERT_IMAGES.Salesforce;
  if (name?.includes("Meta")) return CERT_IMAGES.Meta;
  if (name?.includes("HubSpot")) return CERT_IMAGES.HubSpot;
  if (name?.includes("Analytics") || name?.includes("GA4")) return CERT_IMAGES.Analytics;
  if (name?.includes("Google") || name?.includes("DV360")) return CERT_IMAGES.Google;
  return CERT_IMAGES.Default;
}

function daysToExpiry(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const now = new Date();
  return Math.round((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

const EXPIRING_WINDOW = 60; // days

type CertStatus = "Active" | "Expiring Soon" | "Expired";

/** Derive status from expiry vs the real current date — never trust a stored flag. */
function certStatus(expiryDate: string | null | undefined): CertStatus {
  const d = daysToExpiry(expiryDate);
  if (d === null) return "Active"; // no expiry = perpetual credential
  if (d < 0) return "Expired";
  if (d <= EXPIRING_WINDOW) return "Expiring Soon";
  return "Active";
}

/** Human-readable, never-negative expiry label. */
function expiryLabel(expiryDate: string | null | undefined): string | null {
  const d = daysToExpiry(expiryDate);
  if (d === null) return null;
  if (d < 0) return `Expired ${Math.abs(d)}d ago`;
  if (d === 0) return "Expires today";
  return `${d}d left`;
}

const STATUS_STYLE: Record<CertStatus, string> = {
  Active:          "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Expiring Soon": "bg-amber-50 text-amber-700 border-amber-200",
  Expired:         "bg-rose-50 text-rose-700 border-rose-200",
};

function CertStatusPill({ status }: { status: CertStatus }) {
  return (
    <span className={`rn-pill text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${STATUS_STYLE[status]}`}>
      {status}
    </span>
  );
}

export default function Certifications() {
  const isLoading = false;
  const { toast } = useToast();

  // Attach a derived status to every credential so cards + header stats agree.
  const certs = CERT_SEED.map(c => ({ ...c, status: certStatus(c.expiryDate) }));

  const active   = certs.filter(c => c.status === "Active");
  const expiring = certs.filter(c => c.status === "Expiring Soon");
  const expired  = certs.filter(c => c.status === "Expired");

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner title="Certifications Portfolio" subtitle="Active certs · Renewals · Industry benchmark · Earning timeline"
        image={IMGS.certs} badge={{ label: "Professional Credentials" }}
        actions={<Link href="/certifications/add"><PrimaryBtn icon={Plus}>Add Certification</PrimaryBtn></Link>} />

      <div className="px-8 py-7 max-w-[1400px] mx-auto space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Active Certs"  value={active.length}   icon={CheckCircle2} color="#059669" sub="Valid credentials" />
          <StatCard label="Expiring Soon" value={expiring.length} icon={AlertTriangle} color="#D97706" sub={`Within ${EXPIRING_WINDOW} days`} />
          <StatCard label="Expired"       value={expired.length}  icon={Clock}        color="#DC2626" sub="Need renewal" />
          <StatCard label="Total Credits" value={`${certs.length * 15} CPD`} icon={Award}  color="#7C3AED" sub="Continuing education" />
        </div>

        {/* Expiring alert */}
        {expiring.length > 0 && (
          <div className="rounded-2xl p-4 border border-amber-200 bg-amber-50 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] font-bold text-amber-700 mb-1">Certification Renewal Required</p>
              <p className="text-[12px] text-amber-600">{expiring.map(c => c.name).join(", ")} — expiring within {EXPIRING_WINDOW} days. Start renewal process to maintain compliance.</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Cert cards grid */}
            {isLoading ? (
              <div className="grid grid-cols-2 gap-4">{[1,2,3,4].map(i => <div key={i} className="h-52 bg-slate-100 rounded-2xl animate-pulse" />)}</div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Award className="w-4 h-4" style={{ color: B.primary }} />
                  <span className="text-[14px] font-bold" style={{ color: B.primary }}>My Credentials</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {certs.map(cert => {
                    const label = expiryLabel(cert.expiryDate);
                    const urgencyColor = cert.status === "Expired" ? "#DC2626" : cert.status === "Expiring Soon" ? "#D97706" : "#059669";
                    return (
                      <div key={cert.id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group">
                        <div className="h-24 relative overflow-hidden"
                          style={{ backgroundImage: `url(${getCertBg(cert.name)})`, backgroundSize: "cover", backgroundPosition: "center" }}>
                          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${B.dk}cc, ${B.primary}aa)` }} />
                          <div className="absolute top-3 left-3">
                            <CertStatusPill status={cert.status} />
                          </div>
                          {label !== null && cert.status !== "Active" && (
                            <div className="absolute top-3 right-3">
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: urgencyColor }}>
                                {label}
                              </span>
                            </div>
                          )}
                          <div className="absolute bottom-3 left-3">
                            <Award className="w-7 h-7" style={{ color: B.gold }} />
                          </div>
                        </div>
                        <div className="p-4">
                          <h3 className="text-[13px] font-black text-slate-800 group-hover:text-[#0a579f] transition-colors leading-snug mb-1">{cert.name}</h3>
                          <p className="text-[11px] text-slate-400 mb-2">{cert.provider}</p>
                          <div className="space-y-1 text-[11px]">
                            <div className="flex justify-between">
                              <span className="text-slate-400">Credential ID</span>
                              <span className="font-mono font-bold text-slate-600">RDLN-{String(cert.id).padStart(6, "0")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Issued</span>
                              <span className="font-semibold text-slate-600">{fmtDate(cert.issuedDate, "MMM yyyy")}</span>
                            </div>
                            {cert.expiryDate && (
                              <div className="flex justify-between">
                                <span className="text-slate-400">Expires</span>
                                <span className="font-bold" style={{ color: urgencyColor }}>{fmtDate(cert.expiryDate, "MMM yyyy")}</span>
                              </div>
                            )}
                          </div>
                          <a href={`https://www.credly.com/search#f=&q=${encodeURIComponent(cert.name)}`} target="_blank" rel="noopener noreferrer"
                            className="mt-3 flex items-center gap-1.5 text-[11px] font-bold hover:underline" style={{ color: B.primary }}>
                            <ExternalLink className="w-3 h-3" /> View on Credly
                          </a>
                        </div>
                      </div>
                    );
                  })}
                  {certs.length === 0 && (
                    <div className="col-span-2 text-center py-16 text-slate-400 bg-white rounded-2xl border border-slate-100">
                      <Award className="w-10 h-10 mx-auto mb-3 opacity-30" />
                      <p>No certifications recorded yet.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Industry benchmark */}
            <SectionCard title="vs Industry Benchmark" icon={BarChart3} iconColor="#DC2626">
              <div className="p-5 space-y-4">
                {INDUSTRY_BENCH.map(b => (
                  <div key={b.skill} className="flex items-center gap-4">
                    <div className="w-28 text-[12px] font-semibold text-slate-600 shrink-0">{b.skill}</div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 w-6 text-right">{b.you}</span>
                        <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${(b.you / 3) * 100}%`, backgroundColor: b.color }} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">You</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-300 w-6 text-right">{b.avg}</span>
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-slate-300" style={{ width: `${(b.avg / 3) * 100}%` }} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-300">Avg</span>
                      </div>
                    </div>
                  </div>
                ))}
                <p className="text-[10px] text-slate-400 mt-2">Industry average based on peer data from comparable roles.</p>
              </div>
            </SectionCard>
          </div>

          {/* Right rail */}
          <div className="space-y-5">
            {/* Earning timeline */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Earning Timeline</span>
              </div>
              <div className="relative">
                <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-slate-100" />
                <div className="space-y-4">
                  {TIMELINE.map((t, i) => (
                    <div key={i} className="relative pl-8 flex items-start gap-2">
                      <div className="absolute left-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-black" style={{ backgroundColor: B.primary }}>
                        {t.year.toString().slice(2)}
                      </div>
                      <div>
                        <p className="text-[12px] font-bold text-slate-800 leading-snug">{t.cert}</p>
                        <p className="text-[10px] text-slate-400">{t.provider} · {t.year}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Renewal dark card */}
            <div className="rounded-2xl p-5 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
              <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${B.gold}, transparent)` }} />
              <div className="relative z-10">
                <Shield className="w-5 h-5 mb-3" style={{ color: B.cyan }} />
                <p className="text-[12px] font-black text-white mb-1">Annual Cert Budget</p>
                <p className="text-[28px] font-black" style={{ color: B.cyan }}>₹45,000</p>
                <p className="text-[11px] text-white/50 mt-1">FY26 training budget</p>
                <div className="mt-3 bg-white/10 rounded-xl p-3">
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-white/50">Used</span>
                    <span className="text-white font-bold">₹18,500</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: "41%", backgroundColor: B.gold }} />
                  </div>
                  <p className="text-[10px] text-white/40 mt-1">₹26,500 remaining</p>
                </div>
              </div>
            </div>

            {/* Recommended certs */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Star className="w-4 h-4" style={{ color: B.gold }} />
                <span className="text-[13px] font-bold" style={{ color: B.primary }}>Recommended Next</span>
              </div>
              <div className="space-y-2.5">
                {[
                  { name: "Google Ads Video Certification",  cost: "₹0",      hours: "8h prep" },
                  { name: "Marketo Certified Expert (MCE)",   cost: "₹22,000", hours: "45h prep" },
                  { name: "CDMP — Digital Marketing Pro",     cost: "₹18,000", hours: "35h prep" },
                ].map(c => (
                  <Link key={c.name} href="/certifications/add">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-[#0a579f]/40 hover:bg-blue-50 transition-colors cursor-pointer">
                      <p className="text-[12px] font-bold text-slate-800 mb-1">{c.name}</p>
                      <div className="flex gap-3 text-[10px] text-slate-400">
                        <span>{c.cost}</span>
                        <span>{c.hours}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
