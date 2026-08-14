import { useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Send, Paperclip, AlertCircle, X, FileText } from "lucide-react";
import DetailScaffold, { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { B, IMGS } from "@/components/ui/PageBanner";
import { useToast } from "@/hooks/use-toast";
import { addTicket } from "@/lib/ticketStore";

const CATEGORIES = [
  { value: "IT & Access",       sla: "8 hr",  emoji: "💻" },
  { value: "Payroll & Finance", sla: "24 hr", emoji: "💰" },
  { value: "HR & Benefits",     sla: "16 hr", emoji: "🏥" },
  { value: "Facilities",        sla: "8 hr",  emoji: "🏢" },
  { value: "Procurement",       sla: "48 hr", emoji: "📦" },
  { value: "Training",          sla: "48 hr", emoji: "🎓" },
];

const PRIORITIES = [
  { value: "Low",      desc: "Non-blocking, can wait"  },
  { value: "Medium",   desc: "Affects my work, not blocking" },
  { value: "High",     desc: "Blocks my work" },
  { value: "Critical", desc: "Outage / security incident" },
];

export default function NewTicket() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({ category: "", priority: "Medium", title: "", description: "" });
  const [files, setFiles] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const update = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }));
  const onPickFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files; if (!list) return;
    setFiles(f => [...f, ...Array.from(list)].slice(0, 6));
    e.target.value = "";
  };

  const submit = () => {
    if (!form.category || !form.title) {
      toast({ title: "Missing fields", description: "Please pick a category and title" });
      return;
    }
    const seq = String(Math.floor(42 + Math.random() * 900)).padStart(4, "0");
    const id = `TKT-2026-${seq}`;
    addTicket({
      id,
      empId: "RUD-2024-0847",
      empName: "Arjun Patra",
      title: form.title,
      category: form.category,
      priority: form.priority as "Low" | "Medium" | "High" | "Critical",
      description: form.description,
      status: "Open",
      createdAt: new Date().toISOString().slice(0, 10),
      attachments: files.length,
    });
    toast({ title: `Ticket ${id} raised`, description: files.length ? `${files.length} attachment${files.length === 1 ? "" : "s"} · Support will respond within SLA` : "Support will respond within SLA" });
    setLocation("/helpdesk");
  };

  const selectedCat = CATEGORIES.find(c => c.value === form.category);

  return (
    <DetailScaffold title="Raise a Ticket" subtitle="Submit an issue or request — IT, HR, Payroll, Facilities, and more"
      image={IMGS.helpdesk} badge={{ label: "Helpdesk" }} backHref="/helpdesk" backLabel="Back to helpdesk">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <FormCard title="Ticket Details">
            <div className="space-y-4">
              <Field label="Category" required>
                <div className="grid grid-cols-3 gap-2">
                  {CATEGORIES.map(c => (
                    <button key={c.value} onClick={() => update("category", c.value)}
                      className="px-3 py-3 rounded-xl border-2 text-left transition-all"
                      style={form.category === c.value ? { borderColor: B.primary, backgroundColor: B.primary + "08" } : { borderColor: "#e2e8f0" }}>
                      <span className="text-lg">{c.emoji}</span>
                      <p className="text-[11px] font-bold text-slate-800 mt-1">{c.value}</p>
                      <p className="text-[10px] text-slate-400">SLA: {c.sla}</p>
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Title" required>
                <input value={form.title} onChange={e => update("title", e.target.value)} placeholder="e.g. Unable to access VPN since morning" className={inputCls} />
              </Field>

              <Field label="Priority" required>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {PRIORITIES.map(p => (
                    <button key={p.value} onClick={() => update("priority", p.value)}
                      className="px-3 py-2 rounded-xl border-2 text-left transition-all"
                      style={form.priority === p.value ? { borderColor: B.primary, backgroundColor: B.primary + "08" } : { borderColor: "#e2e8f0" }}>
                      <p className="text-[12px] font-bold text-slate-800">{p.value}</p>
                      <p className="text-[10px] text-slate-400">{p.desc}</p>
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Description" hint="Steps to reproduce, error messages, screenshots URLs help us resolve faster.">
                <textarea value={form.description} onChange={e => update("description", e.target.value)} rows={6} className={inputCls} />
              </Field>

              <div>
                <input ref={fileRef} type="file" multiple accept="image/*,application/pdf,.log,.txt" onChange={onPickFiles} className="hidden" />
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="text-[11px] font-bold flex items-center gap-1.5 hover:underline" style={{ color: B.primary }}>
                  <Paperclip className="w-3.5 h-3.5" /> Attach screenshots / logs (optional)
                </button>
                {files.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {files.map((f, i) => (
                      <li key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-[12px]">
                        <span className="flex items-center gap-2 text-slate-700"><FileText className="w-3.5 h-3.5 text-slate-400" /> {f.name} <span className="text-slate-400">· {(f.size / 1024).toFixed(0)} KB</span></span>
                        <button type="button" onClick={() => setFiles(fs => fs.filter((_, j) => j !== i))} className="text-slate-400 hover:text-red-600"><X className="w-3.5 h-3.5" /></button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {selectedCat && (
                <div className="rounded-xl p-3 flex items-center gap-3" style={{ backgroundColor: B.primary + "08" }}>
                  <AlertCircle className="w-4 h-4 shrink-0" style={{ color: B.primary }} />
                  <p className="text-[12px] text-slate-600">SLA for {selectedCat.value}: <span className="font-bold">{selectedCat.sla}</span></p>
                </div>
              )}

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-50">
                <SecondaryBtn onClick={() => setLocation("/helpdesk")}>Cancel</SecondaryBtn>
                <PrimarySubmitBtn onClick={submit}><span className="inline-flex items-center gap-1.5"><Send className="w-3.5 h-3.5" /> Submit Ticket</span></PrimarySubmitBtn>
              </div>
            </div>
          </FormCard>
        </div>

        <div className="space-y-5">
          <FormCard title="Before you submit">
            <ul className="text-[12px] text-slate-600 space-y-2">
              <li>📚 Search the knowledge base — your issue may be already documented.</li>
              <li>🔁 Restart your laptop or VPN client first for IT issues.</li>
              <li>📎 Attach relevant screenshots / error messages.</li>
              <li>🔗 Link any related tickets if you've raised one before.</li>
            </ul>
          </FormCard>
          <FormCard title="Helpful Articles">
            {[
              { label: "How to reset your VPN credentials",    href: "/helpdesk" },
              { label: "Submitting expense claims step-by-step", href: "/reimbursements" },
              { label: "Setting up 2FA on your workstation",    href: "/helpdesk" },
            ].map(a => (
              <Link key={a.label} href={a.href}>
                <p className="text-[12px] text-slate-600 hover:text-[#0a579f] cursor-pointer py-1">→ {a.label}</p>
              </Link>
            ))}
          </FormCard>
        </div>
      </div>
    </DetailScaffold>
  );
}
