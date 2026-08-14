import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { X, CheckCircle2, Copy, AlertCircle, KeyRound, User, Building2, ShieldCheck, Eye, EyeOff, RefreshCw } from "lucide-react";
import { addAdmin, addClient, addEmployee, generatePassword, makeInitials } from "@/lib/accountStore";
import { ADMIN_PERMS, type AdminRole } from "@/lib/auth";
import { ADMIN_ROLE_LABELS } from "@/lib/demoAccounts";

const VIOLET = "#7c3aed";
const NAVY = "#3730a3";
const EMERALD = "#10b981";
const MAGENTA = "#e11d74";

interface BaseProps { open: boolean; onClose: () => void; }

/* ------------------------------------------------------------------ */
/* Shared sheet shell                                                  */
/* ------------------------------------------------------------------ */

function SheetShell({
  open, onClose, title, subtitle, icon: Icon, accent, children,
}: BaseProps & { title: string; subtitle: string; icon: typeof User; accent: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" onClick={onClose} />}
      <div
        className="fixed top-0 right-0 h-full w-full sm:w-[520px] bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out"
        style={{ transform: open ? "translateX(0)" : "translateX(100%)" }}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4"
          style={{ background: `linear-gradient(135deg, ${NAVY}, ${accent})` }}>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-[16px] font-black text-white tracking-tight">{title}</h2>
              <p className="text-[12px] text-white/80 mt-0.5">{subtitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1.5">{label}</label>
      {children}
      {hint && <p className="text-[10.5px] text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

const inputCls = "w-full px-3 py-2 text-[13px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 transition-all";

function SuccessView({
  title, email, password, accent, onClose, onAddAnother,
}: { title: string; email: string; password: string; accent: string; onClose: () => void; onAddAnother: () => void }) {
  const [copied, setCopied] = useState(false);
  const [reveal, setReveal] = useState(true);
  const creds = `Email: ${email}\nPassword: ${password}`;
  const copy = () => {
    try {
      navigator.clipboard.writeText(creds);
      setCopied(true); setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: EMERALD + "1A" }}>
          <CheckCircle2 className="w-6 h-6" style={{ color: EMERALD }} />
        </div>
        <div>
          <h3 className="text-[16px] font-black text-slate-900">{title}</h3>
          <p className="text-[12px] text-slate-500">They can sign in immediately at the login page using these credentials.</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
        <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">Sign-in credentials</div>

        <div>
          <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">Email</div>
          <div className="text-[13px] font-mono font-bold text-slate-900 break-all bg-white px-2.5 py-2 rounded-lg border border-slate-200">{email}</div>
        </div>

        <div>
          <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">Password</div>
          <div className="flex items-center gap-2 bg-white px-2.5 py-2 rounded-lg border border-slate-200">
            <span className="text-[13px] font-mono font-bold text-slate-900 break-all flex-1">
              {reveal ? password : "•".repeat(Math.min(password.length, 14))}
            </span>
            <button type="button" onClick={() => setReveal(r => !r)}
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100" aria-label={reveal ? "Hide" : "Show"}>
              {reveal ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <button onClick={copy}
          className="w-full px-3 py-2 rounded-lg text-[11.5px] font-bold flex items-center justify-center gap-1.5 text-white shadow-sm"
          style={{ background: copied ? EMERALD : accent }}>
          <Copy className="w-3.5 h-3.5" /> {copied ? "Copied!" : "Copy email + password"}
        </button>
      </div>

      <div className="mt-4 p-3 rounded-xl border border-amber-200 bg-amber-50 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 mt-0.5 text-amber-600 shrink-0" />
        <p className="text-[11.5px] text-amber-800">
          Share these credentials with the user over a secure channel. Once you close this panel the password will not be shown again.
        </p>
      </div>

      <div className="flex items-center gap-2 mt-5">
        <button onClick={onClose}
          className="flex-1 px-4 py-2.5 rounded-lg text-[12.5px] font-bold text-white shadow-sm hover:shadow-md"
          style={{ background: `linear-gradient(135deg, ${NAVY}, ${accent})` }}>
          Done
        </button>
        <button onClick={onAddAnother}
          className="px-4 py-2.5 rounded-lg text-[12.5px] font-bold border border-slate-200 hover:bg-slate-50 text-slate-700">
          Add another
        </button>
      </div>
    </div>
  );
}

/* Reusable password + confirm composer with show/hide and one-click generator. */
function PasswordPair({
  password, setPassword, confirm, setConfirm, accent,
}: { password: string; setPassword: (v: string) => void; confirm: string; setConfirm: (v: string) => void; accent: string }) {
  const [show, setShow] = useState(false);
  const generate = () => { const p = generatePassword(); setPassword(p); setConfirm(p); setShow(true); };
  const mismatch = confirm.length > 0 && confirm !== password;

  return (
    <>
      <Field label="Password *" hint="Minimum 6 characters. They'll use this with their email to sign in.">
        <div className="relative">
          <input
            type={show ? "text" : "password"}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className={`${inputCls} pr-20 font-mono`}
            required
            minLength={6}
            autoComplete="new-password"
          />
          <div className="absolute inset-y-0 right-1.5 flex items-center gap-0.5">
            <button type="button" onClick={() => setShow(s => !s)}
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
            <button type="button" onClick={generate}
              className="px-1.5 py-1 rounded-md text-[10.5px] font-bold flex items-center gap-1 text-white"
              style={{ background: accent }}>
              <RefreshCw className="w-3 h-3" /> Auto
            </button>
          </div>
        </div>
      </Field>
      <Field label="Confirm password *">
        <input
          type={show ? "text" : "password"}
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          placeholder="Re-enter the same password"
          className={`${inputCls} font-mono ${mismatch ? "border-rose-300 bg-rose-50/60" : ""}`}
          required
          minLength={6}
          autoComplete="new-password"
        />
        {mismatch && <p className="text-[10.5px] text-rose-600 mt-1 font-medium">Passwords don't match yet.</p>}
      </Field>
    </>
  );
}

function validatePassword(pw: string, confirm: string): string | null {
  if (pw.length < 6) return "Password must be at least 6 characters.";
  if (pw !== confirm) return "Passwords don't match.";
  return null;
}

/* ------------------------------------------------------------------ */
/* Employee sheet                                                      */
/* ------------------------------------------------------------------ */

const CLIENT_OPTS = ["HDFC Bank", "Tanishq", "Maruti Suzuki", "Tata 1mg", "Zomato", "Swiggy", "Nykaa Fashion", "Paytm Money", "Bench"];
const LEVEL_OPTS = ["L3", "L4", "L5", "L6"];
const LOCATION_OPTS = ["Mumbai", "Bengaluru", "Gurugram", "Pune", "Hyderabad", "Chennai", "Remote"];
const STATUS_OPTS: Array<"Active" | "Onboarding" | "On Leave" | "Notice"> = ["Onboarding", "Active", "On Leave", "Notice"];

export function CreateEmployeeSheet({ open, onClose }: BaseProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("");
  const [level, setLevel] = useState("L4");
  const [client, setClient] = useState(CLIENT_OPTS[0]);
  const [location, setLocation] = useState(LOCATION_OPTS[0]);
  const [ctc, setCtc] = useState("");
  const [status, setStatus] = useState<typeof STATUS_OPTS[number]>("Onboarding");
  const [empId, setEmpId] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ email: string; password: string } | null>(null);

  const reset = () => {
    setName(""); setEmail(""); setDesignation(""); setLevel("L4");
    setClient(CLIENT_OPTS[0]); setLocation(LOCATION_OPTS[0]); setCtc("");
    setStatus("Onboarding"); setEmpId(""); setPassword(""); setConfirm("");
    setError(null); setCreated(null);
  };
  const closeAll = () => { reset(); onClose(); };

  const suggestedId = useMemo(() => {
    const yr = new Date().getFullYear();
    const tail = String(Math.floor(1000 + Math.random() * 9000));
    return `RUD-${yr}-${tail}`;
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !cleanEmail || !designation.trim() || !ctc.trim()) {
      setError("Please fill in all required fields."); return;
    }
    if (!cleanEmail.includes("@")) { setError("Please provide a valid email address."); return; }
    const pwErr = validatePassword(password, confirm);
    if (pwErr) { setError(pwErr); return; }
    try {
      await addEmployee({
        email: cleanEmail, password, name: name.trim(), initials: makeInitials(name),
        org: "Rudlyn Marketing Pvt. Ltd.",
        empId: (empId.trim() || suggestedId).toUpperCase(),
        designation: designation.trim(), level, client, location,
        ctc: ctc.trim().startsWith("₹") ? ctc.trim() : `₹${ctc.trim()}`,
        status, createdAt: new Date().toISOString(),
      });
      setCreated({ email: cleanEmail, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create employee.");
    }
  };

  return (
    <SheetShell open={open} onClose={closeAll} title="Add new employee" subtitle="Provision a Rudlyn FTE and grant immediate workspace access" icon={User} accent={VIOLET}>
      {created ? (
        <SuccessView title="Employee created" email={created.email} password={created.password} accent={VIOLET} onClose={closeAll} onAddAnother={reset} />
      ) : (
        <form onSubmit={submit} className="p-5 space-y-4">
          <Field label="Full name *">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Arjun Patra" className={inputCls} required />
          </Field>
          <Field label="Official email *" hint="Must be a @rudlyn.com address">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="firstname.lastname@rudlyn.com" className={inputCls} required />
          </Field>
          <Field label="Designation *">
            <input value={designation} onChange={e => setDesignation(e.target.value)} placeholder="e.g. Sr. Marketing Manager" className={inputCls} required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Level">
              <select value={level} onChange={e => setLevel(e.target.value)} className={inputCls}>
                {LEVEL_OPTS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select value={status} onChange={e => setStatus(e.target.value as typeof STATUS_OPTS[number])} className={inputCls}>
                {STATUS_OPTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Client engagement">
              <select value={client} onChange={e => setClient(e.target.value)} className={inputCls}>
                {CLIENT_OPTS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Location">
              <select value={location} onChange={e => setLocation(e.target.value)} className={inputCls}>
                {LOCATION_OPTS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Annual CTC *" hint="In lakhs, e.g. 28L or 1.2Cr">
              <input value={ctc} onChange={e => setCtc(e.target.value)} placeholder="₹28L" className={inputCls} required />
            </Field>
            <Field label="Employee ID" hint={`Auto: ${suggestedId}`}>
              <input value={empId} onChange={e => setEmpId(e.target.value)} placeholder={suggestedId} className={`${inputCls} font-mono`} />
            </Field>
          </div>

          <div className="pt-3 mt-2 border-t border-slate-200">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <KeyRound className="w-3 h-3" /> Sign-in credentials
            </div>
            <div className="space-y-3">
              <PasswordPair password={password} setPassword={setPassword} confirm={confirm} setConfirm={setConfirm} accent={VIOLET} />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg border border-rose-200 bg-rose-50">
              <AlertCircle className="w-4 h-4 mt-0.5 text-rose-600 shrink-0" />
              <span className="text-[12px] text-rose-700 font-medium">{error}</span>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button type="button" onClick={closeAll}
              className="flex-1 px-4 py-2.5 rounded-lg text-[12.5px] font-bold border border-slate-200 hover:bg-slate-50 text-slate-700">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 px-4 py-2.5 rounded-lg text-[12.5px] font-bold text-white shadow-sm hover:shadow-md flex items-center justify-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
              Create employee →
            </button>
          </div>
        </form>
      )}
    </SheetShell>
  );
}

/* ------------------------------------------------------------------ */
/* Client sheet                                                        */
/* ------------------------------------------------------------------ */

const PHASE_OPTS: Array<"Sourcing" | "Onboarding" | "Integration" | "Operations" | "Development" | "Performance"> =
  ["Sourcing", "Onboarding", "Integration", "Operations", "Development", "Performance"];
const CSM_OPTS = ["Ishaan Verma", "Nikita Bansal", "Aditi Khanna", "Karthik Mahesh", "Riya Sengupta"];

export function CreateClientSheet({ open, onClose }: BaseProps) {
  const [org, setOrg] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("");
  const [csm, setCsm] = useState(CSM_OPTS[0]);
  const [phase, setPhase] = useState<typeof PHASE_OPTS[number]>("Onboarding");
  const [clientCode, setClientCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ email: string; password: string } | null>(null);

  const suggestedCode = useMemo(() => {
    const prefix = (org.replace(/[^A-Za-z]/g, "").slice(0, 3) || "NEW").toUpperCase();
    const tail = String(Math.floor(100 + Math.random() * 900));
    return `CL-${prefix}-${tail}`;
  }, [org, open]);

  const reset = () => {
    setOrg(""); setName(""); setEmail(""); setDesignation("");
    setCsm(CSM_OPTS[0]); setPhase("Onboarding"); setClientCode("");
    setPassword(""); setConfirm("");
    setError(null); setCreated(null);
  };
  const closeAll = () => { reset(); onClose(); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!org.trim() || !name.trim() || !cleanEmail || !designation.trim()) {
      setError("Please fill in all required fields."); return;
    }
    if (!cleanEmail.includes("@")) { setError("Please provide a valid email address."); return; }
    const pwErr = validatePassword(password, confirm);
    if (pwErr) { setError(pwErr); return; }
    try {
      await addClient({
        email: cleanEmail, password, name: name.trim(), initials: makeInitials(name),
        org: org.trim(), designation: designation.trim(),
        clientCode: (clientCode.trim() || suggestedCode).toUpperCase(),
        csm, phase, createdAt: new Date().toISOString(),
      });
      setCreated({ email: cleanEmail, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create client.");
    }
  };

  return (
    <SheetShell open={open} onClose={closeAll} title="Add new client" subtitle="Onboard a brand and provision their primary contact" icon={Building2} accent={EMERALD}>
      {created ? (
        <SuccessView title="Client contact created" email={created.email} password={created.password} accent={EMERALD} onClose={closeAll} onAddAnother={reset} />
      ) : (
        <form onSubmit={submit} className="p-5 space-y-4">
          <Field label="Organisation name *">
            <input value={org} onChange={e => setOrg(e.target.value)} placeholder="e.g. Tanishq · Titan Company Ltd." className={inputCls} required />
          </Field>
          <Field label="Primary contact name *">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Priya Kapoor" className={inputCls} required />
          </Field>
          <Field label="Contact email *" hint="The email they'll use to sign in">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="contact@brand.com" className={inputCls} required />
          </Field>
          <Field label="Designation *">
            <input value={designation} onChange={e => setDesignation(e.target.value)} placeholder="e.g. Head of Brand & Digital" className={inputCls} required />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Engagement phase">
              <select value={phase} onChange={e => setPhase(e.target.value as typeof PHASE_OPTS[number])} className={inputCls}>
                {PHASE_OPTS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Client Success Manager">
              <select value={csm} onChange={e => setCsm(e.target.value)} className={inputCls}>
                {CSM_OPTS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Client code" hint={`Auto: ${suggestedCode}`}>
            <input value={clientCode} onChange={e => setClientCode(e.target.value)} placeholder={suggestedCode} className={`${inputCls} font-mono`} />
          </Field>

          <div className="pt-3 mt-2 border-t border-slate-200">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <KeyRound className="w-3 h-3" /> Sign-in credentials
            </div>
            <div className="space-y-3">
              <PasswordPair password={password} setPassword={setPassword} confirm={confirm} setConfirm={setConfirm} accent={EMERALD} />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg border border-rose-200 bg-rose-50">
              <AlertCircle className="w-4 h-4 mt-0.5 text-rose-600 shrink-0" />
              <span className="text-[12px] text-rose-700 font-medium">{error}</span>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button type="button" onClick={closeAll}
              className="flex-1 px-4 py-2.5 rounded-lg text-[12.5px] font-bold border border-slate-200 hover:bg-slate-50 text-slate-700">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 px-4 py-2.5 rounded-lg text-[12.5px] font-bold text-white shadow-sm hover:shadow-md flex items-center justify-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${NAVY}, ${EMERALD})` }}>
              Create client →
            </button>
          </div>
        </form>
      )}
    </SheetShell>
  );
}

/* ------------------------------------------------------------------ */
/* Admin sheet                                                         */
/* ------------------------------------------------------------------ */

const ADMIN_ROLE_DESC: Record<AdminRole, string> = {
  full_admin: "Unrestricted access — admin home, executive dashboard, clients and admin user management.",
  recruiter:  "Recruitment, Talent Requests, onboarding hand-off and workspace settings. No clients list, finance or admin home.",
  hr:         "Employees, performance, leave, policies and compliance. No clients, finance or admin home.",
  finance:    "Payroll, salaries, billing and invoices. No clients, admin home or executive dashboard.",
};

export function CreateAdminSheet({ open, onClose }: BaseProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("");
  const [adminRole, setAdminRole] = useState<AdminRole>("recruiter");
  const [empId, setEmpId] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ email: string; password: string } | null>(null);

  const suggestedId = useMemo(() => {
    const tail = String(Math.floor(100 + Math.random() * 900));
    return `RUD-ADM-0${tail}`;
  }, [open]);

  const reset = () => {
    setName(""); setEmail(""); setDesignation("");
    setAdminRole("recruiter"); setEmpId("");
    setPassword(""); setConfirm("");
    setError(null); setCreated(null);
  };
  const closeAll = () => { reset(); onClose(); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !cleanEmail || !designation.trim()) {
      setError("Please fill in all required fields."); return;
    }
    if (!cleanEmail.includes("@")) { setError("Please provide a valid email address."); return; }
    const pwErr = validatePassword(password, confirm);
    if (pwErr) { setError(pwErr); return; }
    try {
      await addAdmin({
        email: cleanEmail, password, name: name.trim(), initials: makeInitials(name),
        org: "Rudlyn Marketing Pvt. Ltd.",
        empId: (empId.trim() || suggestedId).toUpperCase(),
        designation: designation.trim(), adminRole, createdAt: new Date().toISOString(),
      });
      setCreated({ email: cleanEmail, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create admin.");
    }
  };

  const perms = ADMIN_PERMS[adminRole];
  const isFull = perms.includes("*");

  return (
    <SheetShell open={open} onClose={closeAll} title="Invite admin operator" subtitle="Grant access to the Rudlyn admin console" icon={KeyRound} accent={VIOLET}>
      {created ? (
        <SuccessView title="Admin invited" email={created.email} password={created.password} accent={VIOLET} onClose={closeAll} onAddAnother={reset} />
      ) : (
        <form onSubmit={submit} className="p-5 space-y-4">
          <Field label="Full name *">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Vikram Singh" className={inputCls} required />
          </Field>
          <Field label="Official email *" hint="Must be a @rudlyn.com address">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="firstname@rudlyn.com" className={inputCls} required />
          </Field>
          <Field label="Designation *">
            <input value={designation} onChange={e => setDesignation(e.target.value)} placeholder="e.g. Talent Acquisition Lead" className={inputCls} required />
          </Field>
          <Field label="Employee ID" hint={`Auto: ${suggestedId}`}>
            <input value={empId} onChange={e => setEmpId(e.target.value)} placeholder={suggestedId} className={`${inputCls} font-mono`} />
          </Field>

          <Field label="Admin role *" hint="Determines which sections of the admin console they can access">
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(ADMIN_PERMS) as AdminRole[]).map(r => {
                const active = adminRole === r;
                return (
                  <button key={r} type="button" onClick={() => setAdminRole(r)}
                    className={`text-left p-3 rounded-xl border-2 transition-all ${
                      active ? "border-violet-500 bg-violet-50" : "border-slate-200 hover:border-slate-300"
                    }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <KeyRound className="w-3.5 h-3.5" style={{ color: active ? VIOLET : "#64748b" }} />
                      <span className="text-[12.5px] font-bold" style={{ color: active ? VIOLET : "#0f172a" }}>
                        {ADMIN_ROLE_LABELS[r]}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-slate-500 leading-snug">{ADMIN_ROLE_DESC[r]}</p>
                  </button>
                );
              })}
            </div>
          </Field>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3" style={{ color: EMERALD }} />
              {ADMIN_ROLE_LABELS[adminRole]} will have access to:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {isFull
                ? <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase tracking-wider bg-violet-100 text-violet-700">All sections</span>
                : perms.map(p => (
                    <span key={p} className="px-2 py-0.5 rounded-md text-[10.5px] font-bold uppercase tracking-wider bg-white border border-slate-200 text-slate-700">{p}</span>
                  ))
              }
            </div>
          </div>

          <div className="pt-3 mt-2 border-t border-slate-200">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <KeyRound className="w-3 h-3" /> Sign-in credentials
            </div>
            <div className="space-y-3">
              <PasswordPair password={password} setPassword={setPassword} confirm={confirm} setConfirm={setConfirm} accent={VIOLET} />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg border border-rose-200 bg-rose-50">
              <AlertCircle className="w-4 h-4 mt-0.5 text-rose-600 shrink-0" />
              <span className="text-[12px] text-rose-700 font-medium">{error}</span>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button type="button" onClick={closeAll}
              className="flex-1 px-4 py-2.5 rounded-lg text-[12.5px] font-bold border border-slate-200 hover:bg-slate-50 text-slate-700">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 px-4 py-2.5 rounded-lg text-[12.5px] font-bold text-white shadow-sm hover:shadow-md flex items-center justify-center gap-1.5"
              style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
              Invite admin →
            </button>
          </div>
        </form>
      )}
    </SheetShell>
  );
}
