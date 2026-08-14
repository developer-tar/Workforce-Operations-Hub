import { Phone, Mail, MessageSquare, Shield, Clock, Heart, Brain, Apple, Dumbbell, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import DetailScaffold, { FormCard } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const SERVICES = [
  { icon: Brain,    title: "Mental Health Counselling", desc: "Free 1:1 sessions with certified counsellors. Up to 6 sessions per year, confidential.", color: "#7C3AED" },
  { icon: Phone,    title: "24×7 Emotional Helpline",   desc: "Speak to a trained listener anytime. Anonymous and confidential.",                       color: "#059669" },
  { icon: Apple,    title: "Nutrition Consultation",    desc: "Personalised guidance from a registered dietitian.",                                       color: "#D97706" },
  { icon: Dumbbell, title: "Fitness Coaching",           desc: "Virtual personal training sessions, 3× per month included.",                              color: B.primary },
];

export default function EAP() {
  const { toast } = useToast();

  return (
    <DetailScaffold title="Employee Assistance Programme (EAP)" subtitle="Confidential mental health, emotional, nutrition, and fitness support — at no cost"
      image={IMGS.payslips} badge={{ label: "24×7 Confidential", color: "#DC2626" }}
      backHref="/wellness" backLabel="Back to wellness">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-2xl p-6 text-white relative overflow-hidden" style={{ background: `linear-gradient(135deg, #DC2626, #B91C1C)` }}>
            <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full border-[24px] border-white/5" />
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center">
                <Phone className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-bold uppercase tracking-widest opacity-80">24×7 Confidential Helpline</p>
                <a href="tel:18001234567" className="text-[28px] font-black block mt-0.5">1800 123 4567</a>
                <p className="text-[12px] opacity-80 mt-1">Free · Anonymous · No questions asked</p>
              </div>
            </div>
          </div>

          <FormCard title="Available Services">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SERVICES.map(s => (
                <div key={s.title} className="rounded-xl border border-slate-100 p-4 hover:shadow-md transition-all" style={{ backgroundColor: s.color + "06" }}>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: s.color + "18" }}>
                      <s.icon className="w-4 h-4" style={{ color: s.color }} />
                    </div>
                    <div className="flex-1">
                      <p className="text-[13px] font-bold text-slate-800">{s.title}</p>
                      <p className="text-[11px] text-slate-500 leading-snug mt-0.5">{s.desc}</p>
                    </div>
                  </div>
                  <Link href={`/helpdesk/new?topic=${encodeURIComponent("EAP: " + s.title)}`}>
                    <button
                      className="w-full text-[11px] font-bold py-2 rounded-lg border transition-all hover:opacity-80 flex items-center justify-center gap-1.5"
                      style={{ backgroundColor: s.color + "12", color: s.color, borderColor: s.color + "30" }}>
                      Book Session <ArrowRight className="w-3 h-3" />
                    </button>
                  </Link>
                </div>
              ))}
            </div>
          </FormCard>

          <FormCard title="How EAP Works">
            <div className="space-y-3">
              {[
                { step: "Reach out", desc: "Call the helpline, email, or book online — your choice" },
                { step: "Initial conversation", desc: "Confidential intake to understand your needs (15 min)" },
                { step: "Matched to specialist", desc: "Connected to the right counsellor or therapist" },
                { step: "Sessions & follow-up", desc: "Up to 6 free sessions per year + ongoing as needed" },
              ].map((s, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black text-white shrink-0" style={{ background: `linear-gradient(135deg, #DC2626, #7C3AED)` }}>{i + 1}</div>
                  <div>
                    <p className="text-[13px] font-bold text-slate-800">{s.step}</p>
                    <p className="text-[12px] text-slate-500">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="Confidentiality Promise">
            <div className="flex gap-3 items-start mb-3">
              <Shield className="w-5 h-5 shrink-0" style={{ color: "#059669" }} />
              <div>
                <p className="text-[13px] font-bold text-slate-800">Your conversations are private</p>
                <p className="text-[11px] text-slate-500 leading-relaxed mt-1">EAP services are run by an independent third party. No identifying information is shared with Rudlyn — ever.</p>
              </div>
            </div>
            <ul className="text-[12px] text-slate-600 space-y-1.5 mt-4">
              <li className="flex items-center gap-2"><Clock className="w-3 h-3 text-slate-400" />Available 24×7, all year</li>
              <li className="flex items-center gap-2"><Heart className="w-3 h-3 text-slate-400" />Open to family members too</li>
              <li className="flex items-center gap-2"><Shield className="w-3 h-3 text-slate-400" />Anonymous unless you choose otherwise</li>
            </ul>
          </FormCard>

          <FormCard title="Other Channels">
            <div className="space-y-2">
              <a href="mailto:eap@rudlyn.com" className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors">
                <Mail className="w-4 h-4" style={{ color: B.primary }} />
                <div>
                  <p className="text-[12px] font-bold text-slate-700">eap@rudlyn.com</p>
                  <p className="text-[10px] text-slate-400">Response within 12 hours</p>
                </div>
              </a>
              <Link href="/wellness/eap/chat" className="w-full flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors text-left cursor-pointer">
                <MessageSquare className="w-4 h-4" style={{ color: "#7C3AED" }} />
                <div>
                  <p className="text-[12px] font-bold text-slate-700">Live chat</p>
                  <p className="text-[10px] text-slate-400">Instant · Confidential</p>
                </div>
              </Link>
            </div>
          </FormCard>

          <Link href="/wellness/programs/morning-mindfulness">
            <button className="w-full text-[12px] font-bold py-3 rounded-xl border-2 border-dashed flex items-center justify-center gap-2 hover:opacity-80"
              style={{ borderColor: "#059669" + "40", color: "#059669", backgroundColor: "#05966906" }}>
              Explore wellness programmes <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </Link>
        </div>
      </div>
    </DetailScaffold>
  );
}
