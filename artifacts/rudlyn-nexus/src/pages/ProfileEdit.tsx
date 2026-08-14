import { useState } from "react";
import { useLocation, Link } from "wouter";
import {
  Save, X, Plus, User, Phone, MapPin, Shield, Briefcase,
  Lock, CheckCircle2, AlertCircle, Star, ArrowRight, Camera,
  Heart, CreditCard, Mail,
} from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const COMPLETENESS_CHECKS = [
  { key: "bio",           label: "Professional bio"      },
  { key: "phone",         label: "Mobile number"         },
  { key: "address",       label: "Current address"       },
  { key: "emergencyName", label: "Emergency contact"     },
  { key: "pan",           label: "PAN number"            },
  { key: "bloodGroup",    label: "Blood group"           },
];

export default function ProfileEdit() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({
    firstName: "Arjun",
    lastName: "Patra",
    email: "arjun.patra@rudlyn.com",
    phone: "+91 98765 43210",
    altPhone: "",
    designation: "Sr. Marketing Manager",
    department: "Brand & Performance Marketing",
    location: "Mumbai, IN",
    address: "Bandra West, Mumbai - 400050",
    emergencyName: "Sneha Patra",
    emergencyPhone: "+91 98xxx xxxxx",
    emergencyRelation: "Spouse",
    bio: "Sr. Marketing Manager with 6+ years driving brand strategy and performance marketing for global MarTech clients. Passionate about data-driven campaigns and audience-led growth.",
    skills: ["Adobe Experience Cloud", "Salesforce Marketing Cloud", "Google Analytics 4", "Meta Ads", "Marketo", "SQL"],
    bloodGroup: "O+",
    pan: "ABCDE1234F",
  });
  const [newSkill, setNewSkill] = useState("");

  const update = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }));

  const completedChecks = COMPLETENESS_CHECKS.filter(c => !!(form as Record<string, unknown>)[c.key]);
  const completeness = Math.round((completedChecks.length / COMPLETENESS_CHECKS.length) * 100);

  const save = () => {
    toast({ title: "Profile updated", description: "Your changes have been saved successfully" });
    setLocation("/profile");
  };

  const addSkill = () => {
    if (newSkill.trim() && !form.skills.includes(newSkill.trim())) {
      setForm(f => ({ ...f, skills: [...f.skills, newSkill.trim()] }));
      setNewSkill("");
    }
  };

  return (
    <DetailScaffold
      title="Edit Profile"
      subtitle="Keep your information accurate so HR, payroll and your manager have the right details"
      image={IMGS.profile}
      badge={{ label: "My Profile" }}
      backHref="/profile"
      backLabel="Back to profile"
      actions={
        <PrimarySubmitBtn onClick={save}>
          <span className="inline-flex items-center gap-1.5 text-[11px]">
            <Save className="w-3.5 h-3.5" /> Save Changes
          </span>
        </PrimarySubmitBtn>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Main forms */}
        <div className="lg:col-span-2 space-y-5">

          {/* Avatar + identity */}
          <FormCard title="Identity">
            <div className="flex items-start gap-5 mb-5">
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-[26px] font-black shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.md})` }}>
                  AP
                </div>
                <button className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center shadow-sm hover:bg-slate-50 transition-colors">
                  <Camera className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>
              <div className="flex-1">
                <p className="text-[14px] font-black text-slate-800">Arjun Patra</p>
                <p className="text-[12px] text-slate-500 mt-0.5">Sr. Marketing Manager · Brand & Performance</p>
                <p className="text-[11px] text-slate-400 mt-0.5">EMP ID: RUD-2024-0847</p>
                <div className="flex gap-2 mt-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: B.primary }}>Active</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Onsite · Mumbai</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="First name" required>
                <input value={form.firstName} onChange={e => update("firstName", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Last name" required>
                <input value={form.lastName} onChange={e => update("lastName", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Designation" hint="Managed by HR — not editable">
                <input value={form.designation} disabled className={`${inputCls} opacity-50 cursor-not-allowed`} />
              </Field>
              <Field label="Department" hint="Managed by HR — not editable">
                <input value={form.department} disabled className={`${inputCls} opacity-50 cursor-not-allowed`} />
              </Field>
              <div className="md:col-span-2">
                <Field label="Professional bio">
                  <textarea value={form.bio} onChange={e => update("bio", e.target.value)} rows={3} className={inputCls}
                    placeholder="A brief professional summary visible to your colleagues and manager" />
                </Field>
              </div>
            </div>
          </FormCard>

          {/* Contact */}
          <FormCard title="Contact Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Work email" hint="Managed by IT — not editable">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 pointer-events-none" />
                  <input value={form.email} disabled className={`${inputCls} pl-10 opacity-50 cursor-not-allowed`} />
                </div>
              </Field>
              <Field label="Mobile" required>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input value={form.phone} onChange={e => update("phone", e.target.value)} className={`${inputCls} pl-10`} />
                </div>
              </Field>
              <Field label="Alternate phone">
                <input value={form.altPhone} onChange={e => update("altPhone", e.target.value)} className={inputCls} placeholder="+91 XXXXX XXXXX" />
              </Field>
              <Field label="Work location">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input value={form.location} onChange={e => update("location", e.target.value)} className={`${inputCls} pl-10`} />
                </div>
              </Field>
              <div className="md:col-span-2">
                <Field label="Current address">
                  <textarea value={form.address} onChange={e => update("address", e.target.value)} rows={2} className={inputCls} />
                </Field>
              </div>
            </div>
          </FormCard>

          {/* HR & statutory fields */}
          <FormCard title="HR & Statutory Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="PAN number" hint="As per Income Tax records">
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input value={form.pan} onChange={e => update("pan", e.target.value.toUpperCase())} className={`${inputCls} pl-10 font-mono`} maxLength={10} />
                </div>
              </Field>
              <Field label="Blood group" hint="Used by Rudlyn Cares & medical policy">
                <div className="grid grid-cols-4 gap-1.5">
                  {BLOOD_GROUPS.map(b => (
                    <button key={b} onClick={() => update("bloodGroup", b)}
                      className="py-1.5 rounded-lg text-[11px] font-bold border-2 transition-all"
                      style={form.bloodGroup === b
                        ? { borderColor: "#DC2626", backgroundColor: "#FEE2E2", color: "#DC2626" }
                        : { borderColor: "#e2e8f0", backgroundColor: "white", color: "#64748b" }}>
                      {b}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          </FormCard>

          {/* Emergency contact */}
          <FormCard title="Emergency Contact">
            <div className="p-3 mb-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <p className="text-[12px] text-amber-700 font-medium">This contact will be reached only in a workplace emergency. Keep it current.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Full name" required>
                <input value={form.emergencyName} onChange={e => update("emergencyName", e.target.value)} className={inputCls} />
              </Field>
              <Field label="Phone" required>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input value={form.emergencyPhone} onChange={e => update("emergencyPhone", e.target.value)} className={`${inputCls} pl-10`} />
                </div>
              </Field>
              <Field label="Relationship">
                <select value={form.emergencyRelation} onChange={e => update("emergencyRelation", e.target.value)} className={inputCls}>
                  {["Spouse", "Parent", "Sibling", "Child", "Friend", "Other"].map(r => <option key={r}>{r}</option>)}
                </select>
              </Field>
            </div>
          </FormCard>

          {/* Skills */}
          <FormCard title="Skills & Expertise">
            <p className="text-[12px] text-slate-500 mb-3 leading-relaxed">
              Skills are visible to HR, your manager, and the internal talent marketplace. Add technologies, tools, and competencies.
            </p>
            <div className="flex flex-wrap gap-2 mb-4 min-h-[40px]">
              {form.skills.map(s => (
                <span key={s} className="flex items-center gap-1.5 text-[11.5px] font-bold px-3 py-1.5 rounded-full transition-all"
                  style={{ backgroundColor: B.primary + "12", color: B.primary }}>
                  <Star className="w-2.5 h-2.5" />
                  {s}
                  <button onClick={() => setForm(f => ({ ...f, skills: f.skills.filter(x => x !== s) }))}
                    className="hover:opacity-70 ml-0.5">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newSkill} onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
                placeholder="Type a skill and press Enter or click +"
                className={`${inputCls} flex-1`} />
              <button onClick={addSkill}
                className="px-4 rounded-xl text-white font-bold transition-all hover:opacity-90"
                style={{ backgroundColor: B.primary }}>
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </FormCard>

          <div className="flex gap-3 justify-end">
            <SecondaryBtn onClick={() => setLocation("/profile")}>Cancel</SecondaryBtn>
            <PrimarySubmitBtn onClick={save}>
              <span className="inline-flex items-center gap-1.5">
                <Save className="w-3.5 h-3.5" /> Save Changes
              </span>
            </PrimarySubmitBtn>
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-5">

          {/* Profile completeness */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-4 h-4" style={{ color: B.primary }} />
              <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Profile Strength</h3>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="relative w-16 h-16 shrink-0">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 56 56">
                  <circle cx="28" cy="28" r="22" fill="none" stroke="#f1f5f9" strokeWidth="6" />
                  <circle cx="28" cy="28" r="22" fill="none"
                    stroke={completeness >= 80 ? "#059669" : completeness >= 50 ? "#D97706" : "#DC2626"}
                    strokeWidth="6"
                    strokeDasharray={`${(completeness / 100) * 138} 138`}
                    strokeLinecap="round"
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[14px] font-black text-slate-800">
                  {completeness}%
                </span>
              </div>
              <div>
                <p className="text-[13px] font-black text-slate-800">
                  {completeness >= 80 ? "Strong profile" : completeness >= 50 ? "Almost there" : "Needs attention"}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                  {completedChecks.length} of {COMPLETENESS_CHECKS.length} sections complete
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {COMPLETENESS_CHECKS.map(c => {
                const done = !!(form as Record<string, unknown>)[c.key];
                return (
                  <div key={c.key} className="flex items-center gap-2">
                    {done
                      ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      : <AlertCircle className="w-4 h-4 text-slate-200 shrink-0" />}
                    <span className={`text-[12px] ${done ? "text-slate-700" : "text-slate-400"}`}>{c.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Account links */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-4 h-4" style={{ color: B.gold }} />
              <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Account & Security</h3>
            </div>
            <div className="space-y-1">
              {[
                { icon: Lock,     label: "Change Password",     href: "/settings/security/password", sub: "Last changed 30 days ago" },
                { icon: Shield,   label: "Privacy Settings",    href: "/settings",                 sub: "Control data visibility" },
                { icon: Briefcase,label: "Work History",        href: "/profile",                  sub: "Engagements & roles" },
              ].map(l => (
                <Link key={l.href} href={l.href}>
                  <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "10" }}>
                      <l.icon className="w-3.5 h-3.5" style={{ color: B.primary }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12.5px] font-semibold text-slate-700 group-hover:text-[#0a579f] transition-colors">{l.label}</p>
                      <p className="text-[10.5px] text-slate-400">{l.sub}</p>
                    </div>
                    <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-[#0a579f] transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Contact HR */}
          <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
            <Heart className="w-5 h-5 mb-2.5" style={{ color: B.gold }} />
            <p className="text-[12.5px] font-black mb-1">Need HR to update something?</p>
            <p className="text-[11.5px] text-white/80 leading-relaxed mb-3">
              Fields like designation, department, and Employee ID can only be changed by HR. Contact your HR Partner.
            </p>
            <div className="space-y-1.5 text-[11px] text-white/70">
              <p>HR Partner: <span className="font-bold text-white">Neha Agarwal</span></p>
              <p>HR Manager: <span className="font-bold text-white">Sunita Reddy</span></p>
              <p>IT Ext: <span className="font-bold text-white">1100</span></p>
            </div>
            <Link href="/helpdesk/new">
              <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-black text-[#f4b740] hover:underline cursor-pointer">
                Raise correction request <ArrowRight className="w-3 h-3" />
              </div>
            </Link>
          </div>

        </div>
      </div>
    </DetailScaffold>
  );
}
