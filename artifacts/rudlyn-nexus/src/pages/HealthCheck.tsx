import { useState } from "react";
import { useLocation } from "wouter";
import { Stethoscope, MapPin, Calendar as CalIcon, CheckCircle2, IndianRupee } from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const HOSPITALS = [
  { id: "apollo-bg",  name: "Apollo Hospitals — Bannerghatta Rd",   city: "Bangalore", distance: "4.2 km",  rating: 4.6 },
  { id: "manipal-old",name: "Manipal Hospital — Old Airport Rd",     city: "Bangalore", distance: "6.0 km",  rating: 4.5 },
  { id: "fortis-bg",  name: "Fortis Hospital — Bannerghatta Rd",     city: "Bangalore", distance: "5.5 km",  rating: 4.5 },
  { id: "sakra",      name: "Sakra World Hospital — Marathahalli",   city: "Bangalore", distance: "2.8 km",  rating: 4.7 },
  { id: "narayana",   name: "Narayana Health City — Bommasandra",    city: "Bangalore", distance: "12.0 km", rating: 4.6 },
];

const PACKAGES = [
  { id: "essential", name: "Essential Adult", tests: 42,  desc: "CBC, Lipid Profile, Liver/Kidney, Sugar, ECG", value: "₹4,500 (Rudlyn covered)" },
  { id: "comprehensive", name: "Comprehensive Plus", tests: 78,  desc: "All Essential + Cardiac, Thyroid, Vit D/B12", value: "₹8,500 (Rudlyn covered)" },
  { id: "executive", name: "Executive Wellness", tests: 110, desc: "Full body + Cancer markers + 2D Echo + TMT", value: "₹14,000 (Top-up ₹2,500)" },
];

export default function HealthCheck() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [hospital, setHospital] = useState("");
  const [pkg, setPkg] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("9:00 AM");
  const [includeSpouse, setIncludeSpouse] = useState(false);

  const submit = () => {
    if (!hospital || !pkg || !date) {
      toast({ title: "Missing fields", description: "Please choose hospital, package, and preferred date" });
      return;
    }
    toast({ title: "Health check booked", description: "Confirmation will be emailed within 24 hours" });
    setLocation("/wellness");
  };

  return (
    <DetailScaffold title="Book Annual Health Check" subtitle="Free comprehensive checkup at empanelled hospitals · Includes spouse top-up option"
      image={IMGS.payslips} badge={{ label: "Wellness", color: "#059669" }}
      backHref="/wellness" backLabel="Back to wellness">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <FormCard title="1. Choose your hospital">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {HOSPITALS.map(h => (
                <button key={h.id} onClick={() => setHospital(h.id)}
                  className="text-left rounded-xl border-2 p-3 transition-all"
                  style={hospital === h.id ? { borderColor: B.primary, backgroundColor: B.primary + "08" } : { borderColor: "#e2e8f0" }}>
                  <p className="text-[13px] font-bold text-slate-800">{h.name}</p>
                  <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                    <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" />{h.distance}</span>
                    <span>★ {h.rating}</span>
                  </div>
                </button>
              ))}
            </div>
          </FormCard>

          <FormCard title="2. Choose your package">
            <div className="space-y-3">
              {PACKAGES.map(p => (
                <button key={p.id} onClick={() => setPkg(p.id)}
                  className="w-full text-left rounded-xl border-2 p-4 transition-all"
                  style={pkg === p.id ? { borderColor: B.primary, backgroundColor: B.primary + "08" } : { borderColor: "#e2e8f0" }}>
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="text-[14px] font-black text-slate-800">{p.name} <span className="text-[10px] font-bold ml-2 px-1.5 py-0.5 rounded-full" style={{ backgroundColor: "#7C3AED12", color: "#7C3AED" }}>{p.tests} tests</span></p>
                      <p className="text-[11px] text-slate-500 mt-1">{p.desc}</p>
                    </div>
                    <p className="text-[12px] font-bold whitespace-nowrap" style={{ color: B.primary }}>{p.value}</p>
                  </div>
                </button>
              ))}
            </div>
          </FormCard>

          <FormCard title="3. Schedule">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Preferred date" required><input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputCls} /></Field>
              <Field label="Preferred time">
                <select value={time} onChange={e => setTime(e.target.value)} className={inputCls}>
                  {["7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM"].map(t => <option key={t}>{t}</option>)}
                </select>
              </Field>
            </div>
            <label className="flex items-start gap-2 mt-4 text-[12px] text-slate-600 cursor-pointer">
              <input type="checkbox" checked={includeSpouse} onChange={e => setIncludeSpouse(e.target.checked)} className="mt-0.5" />
              <span>Include spouse (top-up of ₹3,500 from FlexiBenefits)</span>
            </label>
            <div className="flex gap-3 mt-5 justify-end">
              <SecondaryBtn onClick={() => setLocation("/wellness")}>Cancel</SecondaryBtn>
              <PrimarySubmitBtn onClick={submit}>Confirm Booking</PrimarySubmitBtn>
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="Pre-test instructions">
            <ul className="space-y-2 text-[12px] text-slate-600">
              {[
                "Fast for 10–12 hours before the test (water permitted)",
                "Carry a government-issued ID and your Rudlyn ID card",
                "Wear comfortable clothing — short-sleeve preferred",
                "Avoid heavy exercise 24 hours prior",
                "Bring previous medical reports if available",
              ].map((t, i) => (
                <li key={i} className="flex gap-2 items-start"><CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: "#059669" }} />{t}</li>
              ))}
            </ul>
          </FormCard>
          <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
            <Stethoscope className="w-5 h-5 mb-2" style={{ color: B.gold }} />
            <p className="text-[12px] font-bold mb-1">Annual Health Check</p>
            <p className="text-[28px] font-black flex items-baseline gap-1"><IndianRupee className="w-5 h-5" />0</p>
            <p className="text-[11px] opacity-70 mt-1">Fully covered for you · Spouse top-up optional</p>
          </div>
          <FormCard title="Need help?">
            <p className="text-[12px] text-slate-500 mb-3">Wellness Office is here to help you choose.</p>
            <a href="mailto:wellness@rudlyn.com" className="text-[12px] font-bold hover:underline" style={{ color: B.primary }}>
              wellness@rudlyn.com →
            </a>
          </FormCard>
        </div>
      </div>
    </DetailScaffold>
  );
}
