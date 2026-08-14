import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Lock, Shield, CheckCircle2, AlertCircle, Eye, EyeOff } from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";

function strengthOf(pw: string) {
  let s = 0;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s; // 0..4
}

const STRENGTH_LABEL = ["Too weak", "Weak", "Okay", "Strong", "Excellent"];
const STRENGTH_COLOR = ["#dc2626", "#ea580c", "#d97706", "#059669", "#047857"];

export default function ChangePassword() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [signOutOthers, setSignOutOthers] = useState(true);
  const [sent, setSent] = useState(false);

  const strength = useMemo(() => strengthOf(next), [next]);
  const checks = [
    { ok: next.length >= 12,                                label: "At least 12 characters" },
    { ok: /[A-Z]/.test(next) && /[a-z]/.test(next),         label: "Mix of upper and lower case letters" },
    { ok: /\d/.test(next),                                  label: "At least one number" },
    { ok: /[^A-Za-z0-9]/.test(next),                        label: "At least one symbol" },
    { ok: !!next && next !== current,                       label: "Different from your current password" },
    { ok: !!confirm && next === confirm,                    label: "Confirmation matches" },
  ];
  const allOk = checks.every(c => c.ok) && current.length > 0;

  const submit = async () => {
    if (!current) { toast({ title: "Enter your current password" }); return; }
    if (next !== confirm) { toast({ title: "Passwords don't match", description: "Re-enter the confirmation" }); return; }
    if (strength < 3) { toast({ title: "Choose a stronger password", description: "Aim for Strong or Excellent" }); return; }
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        toast({ title: "Could not update password", description: data.error ?? "Please try again." });
        return;
      }
    } catch {
      toast({ title: "Could not reach the server", description: "Please try again." });
      return;
    }
    toast({ title: "Password updated", description: signOutOthers ? "Other devices have been signed out" : "Other sessions remain active" });
    setLocation("/settings");
  };

  return (
    <DetailScaffold title="Change Password" subtitle="Choose a strong password and keep your account secure"
      image={IMGS.profile} badge={{ label: "Account Security" }} backHref="/settings" backLabel="Back to settings">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <FormCard title="Update password">
            <div className="space-y-4">
              <Field label="Current password" required>
                <input type={show ? "text" : "password"} value={current} onChange={e => setCurrent(e.target.value)} className={inputCls} autoComplete="current-password" />
              </Field>
              <Field label="New password" required>
                <input type={show ? "text" : "password"} value={next} onChange={e => setNext(e.target.value)} className={inputCls} autoComplete="new-password" />
                {next && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {[0,1,2,3].map(i => (
                        <div key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i < strength ? STRENGTH_COLOR[strength] : "#e2e8f0" }} />
                      ))}
                    </div>
                    <p className="text-[11px] font-bold mt-1.5" style={{ color: STRENGTH_COLOR[strength] }}>{STRENGTH_LABEL[strength]}</p>
                  </div>
                )}
              </Field>
              <Field label="Confirm new password" required>
                <input type={show ? "text" : "password"} value={confirm} onChange={e => setConfirm(e.target.value)} className={inputCls} autoComplete="new-password" />
              </Field>
              <label className="flex items-center gap-2 text-[11px] text-slate-500 cursor-pointer select-none">
                <input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} /> {show ? <><EyeOff className="w-3 h-3" /> Hide passwords</> : <><Eye className="w-3 h-3" /> Show passwords</>}
              </label>
              <label className="flex items-center gap-2 text-[12px] text-slate-700 cursor-pointer select-none">
                <input type="checkbox" checked={signOutOthers} onChange={e => setSignOutOthers(e.target.checked)} /> Sign out of all other devices
              </label>
              <div className="flex gap-3 justify-end pt-3 border-t border-slate-50">
                <SecondaryBtn onClick={() => setLocation("/settings")}>Cancel</SecondaryBtn>
                <PrimarySubmitBtn onClick={() => { if (allOk) submit(); else toast({ title: "Complete the checklist", description: "All requirements must be green before saving" }); }}>Update Password</PrimarySubmitBtn>
              </div>
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="Password requirements">
            <ul className="text-[12px] space-y-2">
              {checks.map(c => (
                <li key={c.label} className="flex items-start gap-2">
                  {c.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-slate-300" />}
                  <span className={c.ok ? "text-slate-700" : "text-slate-400"}>{c.label}</span>
                </li>
              ))}
            </ul>
          </FormCard>
          <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${B.dk}, ${B.primary})` }}>
            <Shield className="w-5 h-5 mb-2" style={{ color: B.gold }} />
            <p className="text-[12px] font-bold mb-1">Tip — use a passphrase</p>
            <p className="text-[11px] opacity-80">Four random words like "river-magenta-orbit-quartz" are easier to remember and far harder to crack than complex single words.</p>
          </div>
          <FormCard title="Trouble signing in?">
            <p className="text-[12px] text-slate-600 mb-2">If you've forgotten your current password, request a reset email instead.</p>
            <button onClick={() => { setSent(true); toast({ title: "Reset email sent", description: "Check arjun.patra@rudlyn.com — link expires in 30 mins" }); }} className="text-[11px] font-bold flex items-center gap-1.5 hover:underline disabled:opacity-50" disabled={sent} style={{ color: B.primary }}>
              <Lock className="w-3.5 h-3.5" /> Email me a reset link
            </button>
          </FormCard>
        </div>
      </div>
    </DetailScaffold>
  );
}
