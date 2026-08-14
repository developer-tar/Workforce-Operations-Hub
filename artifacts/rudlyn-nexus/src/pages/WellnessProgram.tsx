import { useState } from "react";
import { useParams, Link } from "wouter";
import { Calendar, Users, Award, Heart, CheckCircle2, Clock, MapPin, Sparkles } from "lucide-react";
import DetailScaffold, { FormCard, PrimarySubmitBtn, NotFoundState } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const PROGRAMS_DATA: Record<string, any> = {
  "morning-mindfulness": { title: "Morning Mindfulness", schedule: "Mon–Fri · 8:00 AM IST", type: "Virtual · Zoom",
    duration: "20 min daily", facilitator: "Dr. Anjali Mehta (Mind Wellness)", participants: 142, points: 30,
    summary: "Start every weekday with a 20-minute guided mindfulness session. Improve focus, manage stress, and build a daily wellbeing habit.",
    benefits: ["Reduces workplace stress and anxiety", "Improves focus and decision-making", "Earn 30 wellness points per attended session", "Open to all employees and family members"],
    schedule_detail: ["Monday — Breathwork & body scan", "Tuesday — Loving-kindness meditation", "Wednesday — Focus & concentration", "Thursday — Stress release", "Friday — Gratitude & reflection"],
  },
  "stress-relief": { title: "Stress Relief Workshop", schedule: "May 20, 2026 · 4:00–6:00 PM IST", type: "Virtual",
    duration: "2 hours", facilitator: "Mind Wellness Counsellors", participants: 38, points: 50,
    summary: "An interactive workshop on identifying, managing, and reducing stress at work and home. Includes practical exercises and CBT-based techniques.",
    benefits: ["Recognise early signs of burnout", "Build a personalised stress-management plan", "Earn 50 wellness points", "Includes 1:1 follow-up if requested"],
    schedule_detail: ["Hour 1 — Foundations: what stress really is", "Hour 2 — Techniques: breathing, journaling, boundaries"],
  },
  "digital-detox": { title: "Digital Detox Challenge", schedule: "Ongoing · Through May 31", type: "Self-paced",
    duration: "21 days", facilitator: "Wellness Office", participants: 89, points: 60,
    summary: "Reclaim your time and attention with a 21-day digital detox challenge. Daily nudges and progress tracking.",
    benefits: ["Improve sleep and mental clarity", "Reduce screen-time related fatigue", "Earn 60 wellness points on completion", "Compete with friends on the leaderboard"],
    schedule_detail: ["Week 1 — Awareness: track your usage", "Week 2 — Boundaries: app limits & screen-free hours", "Week 3 — Habit: replace doomscrolling with offline routines"],
  },
  "heart-health": { title: "Heart Health Awareness Week", schedule: "Jun 1–7, 2026", type: "In-person + Virtual",
    duration: "1 week", facilitator: "Apollo Hospitals (empanelled partner)", participants: 0, points: 80,
    summary: "A week-long programme on cardiovascular health, with free screening camps, expert talks, and nutrition workshops.",
    benefits: ["Free heart health screening (BP, lipid profile)", "Live talks by senior cardiologists", "Healthy meal plans & cooking demos", "Earn 80 wellness points"],
    schedule_detail: ["Mon — Opening keynote: 'Heart health at 30+'", "Wed — Onsite screening camp (Bangalore HQ)", "Fri — Closing webinar + Q&A"],
  },
};

export default function WellnessProgram() {
  const params = useParams();
  const { toast } = useToast();
  const [enrolled, setEnrolled] = useState(false);

  const p = PROGRAMS_DATA[params.id as string];

  if (!p) {
    return (
      <DetailScaffold
        title="Programme not currently running"
        subtitle="This wellness initiative may have concluded or been replaced by a newer cohort"
        image={IMGS.payslips}
        badge={{ label: "Wellness Studio", color: B.coral }}
        backHref="/wellness"
        backLabel="Back to Wellness Studio"
      >
        <NotFoundState
          kindLabel="Programme"
          identifier={params.id}
          reason="Rudlyn's Wellness Studio rotates programmes through the year in partnership with Mind Wellness, Apollo Hospitals, and certified facilitators. The currently active cohorts are below — you can also book a confidential 1:1 EAP session anytime."
          backHref="/wellness"
          backLabel="View Wellness Studio"
          searchHref="/search?q=wellness"
          helpline={{ label: "Book confidential EAP session", href: "/wellness/eap" }}
          suggestions={[
            { label: "Morning Mindfulness", href: "/wellness/programs/morning-mindfulness", meta: "Mon–Fri · 8:00 AM IST · 142 participants" },
            { label: "Stress Relief Workshop", href: "/wellness/programs/stress-relief", meta: "May 20, 2026 · Mind Wellness" },
            { label: "Digital Detox Challenge", href: "/wellness/programs/digital-detox", meta: "21 days · Self-paced · 60 points" },
            { label: "Heart Health Awareness Week", href: "/wellness/programs/heart-health", meta: "Jun 1–7 · Apollo Hospitals" },
          ]}
        />
      </DetailScaffold>
    );
  }

  return (
    <DetailScaffold title={p.title} subtitle={`${p.schedule} · ${p.type}`}
      image={IMGS.payslips} badge={{ label: "Wellness Programme", color: "#059669" }}
      backHref="/wellness" backLabel="Back to wellness">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <FormCard>
            <p className="text-[14px] text-slate-700 leading-relaxed">{p.summary}</p>
            <div className="grid grid-cols-2 gap-3 mt-5">
              <Stat icon={Clock}    label="Duration"    value={p.duration} />
              <Stat icon={Calendar} label="Schedule"     value={p.schedule.split("·")[0].trim()} />
              <Stat icon={Users}    label="Participants" value={`${p.participants}+ enrolled`} />
              <Stat icon={Award}    label="Wellness Pts" value={`${p.points} pts`} highlight />
            </div>
          </FormCard>

          <FormCard title="Benefits">
            <ul className="space-y-2">
              {p.benefits.map((b: string, i: number) => (
                <li key={i} className="flex gap-3 items-start text-[13px] text-slate-600">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#059669" }} />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </FormCard>

          <FormCard title="What to expect">
            <div className="space-y-3">
              {p.schedule_detail.map((s: string, i: number) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl" style={{ backgroundColor: "#05966906" }}>
                  <Sparkles className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#059669" }} />
                  <span className="text-[13px] text-slate-600">{s}</span>
                </div>
              ))}
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title={enrolled ? "You're In" : "Enroll"}>
            {enrolled ? (
              <div className="text-center py-3">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-3" style={{ color: "#059669" }} />
                <p className="text-[13px] font-bold text-slate-800 mb-1">You're enrolled</p>
                <p className="text-[11px] text-slate-500 mb-4">A confirmation email is on its way.</p>
                <Link href="/wellness"><button className="text-[12px] font-bold hover:underline" style={{ color: B.primary }}>← Back to wellness</button></Link>
              </div>
            ) : (
              <>
                <p className="text-[12px] text-slate-500 mb-3">Free for all Rudlyn employees. Earn <span className="font-bold" style={{ color: "#7C3AED" }}>{p.points} wellness points</span> on participation.</p>
                <PrimarySubmitBtn onClick={() => { setEnrolled(true); toast({ title: "Enrolled", description: p.title }); }}>
                  Enroll Now
                </PrimarySubmitBtn>
              </>
            )}
          </FormCard>

          <FormCard title="Facilitator">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[12px] font-black"
                style={{ background: `linear-gradient(135deg, #059669, ${B.cyan})` }}>
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[13px] font-bold text-slate-800">{p.facilitator}</p>
                <p className="text-[11px] text-slate-400">Wellness partner</p>
              </div>
            </div>
          </FormCard>

          <FormCard title="Logistics">
            <div className="space-y-2 text-[12px]">
              <div className="flex items-center gap-2 text-slate-600"><MapPin className="w-3.5 h-3.5 text-slate-400" />{p.type.includes("Virtual") ? "Online · Calendar invite shared" : "Onsite · Bangalore HQ"}</div>
              <div className="flex items-center gap-2 text-slate-600"><Calendar className="w-3.5 h-3.5 text-slate-400" />{p.schedule}</div>
              <div className="flex items-center gap-2 text-slate-600"><Clock className="w-3.5 h-3.5 text-slate-400" />{p.duration}</div>
            </div>
          </FormCard>
        </div>
      </div>
    </DetailScaffold>
  );
}

function Stat({ icon: Icon, label, value, highlight }: { icon: any; label: string; value: string; highlight?: boolean }) {
  return (
    <div className="rounded-xl p-3 flex items-center gap-3" style={{ backgroundColor: highlight ? "#7C3AED10" : "#f8fafc" }}>
      <Icon className="w-4 h-4" style={{ color: highlight ? "#7C3AED" : "#64748b" }} />
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
        <p className="text-[12px] font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}
