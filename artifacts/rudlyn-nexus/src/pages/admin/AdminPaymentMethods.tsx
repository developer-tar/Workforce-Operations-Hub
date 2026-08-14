import { useState, useEffect } from "react";
import {
  Building2, Plus, Trash2, Star, ShieldCheck, Globe, CreditCard,
  CheckCircle2, AlertTriangle, Edit3, X, Save,
} from "lucide-react";
import { AdminPageHeader, KpiStrip, Card, Pill, Section, VIOLET, EMERALD, NAVY, GOLD, MAGENTA } from "./_shared";
import { useToast } from "@/hooks/use-toast";
import { getRudlynAccounts, saveRudlynAccounts, RudlynPayAccount } from "@/lib/paymentStore";

interface AccountForm {
  label: string; bankName: string; beneficiary: string;
  swift: string; iban: string; ifsc: string; currency: string;
}

const EMPTY_FORM: AccountForm = {
  label: "", bankName: "", beneficiary: "Rudlyn Technology Pvt. Ltd.",
  swift: "", iban: "", ifsc: "", currency: "USD",
};

export default function AdminPaymentMethods() {
  const { toast } = useToast();
  const [accounts, setAccounts] = useState<RudlynPayAccount[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<AccountForm>(EMPTY_FORM);

  useEffect(() => {
    setAccounts(getRudlynAccounts());
    const sync = () => setAccounts(getRudlynAccounts());
    window.addEventListener("rudlyn:pay:update", sync);
    return () => window.removeEventListener("rudlyn:pay:update", sync);
  }, []);

  const handleSave = () => {
    if (!form.bankName.trim() || !form.swift.trim() || !form.iban.trim()) {
      toast({ title: "Required fields missing", description: "Bank name, SWIFT and IBAN are required." });
      return;
    }
    let updated: RudlynPayAccount[];
    if (editId) {
      updated = accounts.map(a =>
        a.id === editId ? { ...a, ...form, label: form.label || `${form.bankName} · ${form.currency}` } : a
      );
    } else {
      const newAcc: RudlynPayAccount = {
        id: `acc-${Date.now()}`,
        ...form,
        label: form.label || `${form.bankName} · ${form.currency}`,
        isDefault: accounts.length === 0,
        addedAt: new Date().toISOString().slice(0, 10),
      };
      updated = [...accounts, newAcc];
    }
    saveRudlynAccounts(updated);
    setAccounts(updated);
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
    toast({ title: editId ? "Account updated" : "Account added", description: `${form.bankName} saved to Rudlyn receiving accounts.` });
  };

  const setDefault = (id: string) => {
    const updated = accounts.map(a => ({ ...a, isDefault: a.id === id }));
    saveRudlynAccounts(updated);
    setAccounts(updated);
    toast({ title: "Default account updated", description: "This account will be used for new payment requests." });
  };

  const remove = (id: string) => {
    if (accounts.length <= 1) { toast({ title: "Cannot remove", description: "At least one receiving account is required." }); return; }
    const updated = accounts.filter(a => a.id !== id);
    if (!updated.some(a => a.isDefault)) updated[0].isDefault = true;
    saveRudlynAccounts(updated);
    setAccounts(updated);
    toast({ title: "Account removed" });
  };

  const startEdit = (a: RudlynPayAccount) => {
    setForm({ label: a.label, bankName: a.bankName, beneficiary: a.beneficiary, swift: a.swift, iban: a.iban, ifsc: a.ifsc, currency: a.currency });
    setEditId(a.id);
    setShowForm(true);
  };

  const defaultAcc = accounts.find(a => a.isDefault);

  return (
    <div>
      <AdminPageHeader
        breadcrumb={[{ label: "Finance" }, { label: "Payment Methods" }]}
        eyebrow="Finance · Super Admin"
        title="Rudlyn Receiving Accounts"
        subtitle="Manage international bank accounts where client payments are received. Only Super Admins can configure these."
        actions={
          <button
            onClick={() => { setEditId(null); setForm(EMPTY_FORM); setShowForm(true); }}
            className="px-3 py-2 text-[12px] font-bold rounded-lg text-white shadow-md flex items-center gap-1.5"
            style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
            <Plus className="w-3.5 h-3.5" /> Add account
          </button>
        }
      />
      <Section>
        <KpiStrip items={[
          { label: "Configured Accounts", value: String(accounts.length),   icon: Building2,   accent: NAVY,    delta: "Receiving bank accounts" },
          { label: "Default Currency",    value: "USD",                      icon: Globe,       accent: EMERALD, delta: "United States Dollar" },
          { label: "Default Account",     value: defaultAcc?.bankName ?? "—",icon: Star,        accent: GOLD,    delta: "Primary receiving account" },
          { label: "Security Level",      value: "PCI-DSS",                  icon: ShieldCheck, accent: VIOLET,  delta: "Encrypted · Verified" },
        ]} />

        {/* Add / Edit form */}
        {showForm && (
          <div className="rounded-2xl border-2 p-6 bg-white shadow-lg" style={{ borderColor: VIOLET + "40" }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[15px] font-bold text-slate-900">{editId ? "Edit receiving account" : "Add new receiving account"}</h3>
              <button onClick={() => { setShowForm(false); setEditId(null); setForm(EMPTY_FORM); }}
                className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {([
                { label: "Display label",        key: "label",       ph: "e.g. HDFC Bank · Hyderabad (Primary · USD)", mono: false, required: false },
                { label: "Bank name",            key: "bankName",    ph: "e.g. HDFC Bank Ltd.",                        mono: false, required: true  },
                { label: "Beneficiary name",     key: "beneficiary", ph: "Legal entity name",                          mono: false, required: true  },
                { label: "SWIFT / BIC code",     key: "swift",       ph: "e.g. HDFCINBB",                             mono: true,  required: true  },
                { label: "IBAN / Account number",key: "iban",        ph: "e.g. IN04HDFC0000001234521",                mono: true,  required: true  },
                { label: "IFSC code",            key: "ifsc",        ph: "e.g. HDFC0000123",                          mono: true,  required: false },
              ] as const).map(f => (
                <div key={f.key} className={f.key === "label" || f.key === "beneficiary" ? "md:col-span-2" : ""}>
                  <label
                    htmlFor={`acc-field-${f.key}`}
                    className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                    {f.label}{f.required && <span className="text-rose-500 ml-0.5">*</span>}
                  </label>
                  <input
                    id={`acc-field-${f.key}`}
                    value={form[f.key]}
                    onChange={e => setForm(v => ({ ...v, [f.key]: f.mono ? e.target.value.toUpperCase() : e.target.value }))}
                    placeholder={f.ph}
                    name={`rudlyn-acc-${f.key}`}
                    autoComplete="off"
                    className={`w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-400 transition-colors${f.mono ? " font-mono" : ""}`}
                  />
                </div>
              ))}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Currency</label>
                <select value={form.currency} onChange={e => setForm(v => ({ ...v, currency: e.target.value }))}
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:outline-none">
                  <option value="USD">USD — United States Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                  <option value="SGD">SGD — Singapore Dollar</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
              <button onClick={() => { setShowForm(false); setEditId(null); setForm(EMPTY_FORM); }}
                className="px-4 py-2 text-[12px] font-semibold border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleSave}
                className="px-5 py-2 text-[12px] font-bold text-white rounded-lg flex items-center gap-1.5"
                style={{ background: `linear-gradient(135deg, ${VIOLET}, ${MAGENTA})` }}>
                <Save className="w-3.5 h-3.5" /> {editId ? "Save changes" : "Save account"}
              </button>
            </div>
          </div>
        )}

        {/* Account list */}
        <Card title={`Receiving Accounts (${accounts.length})`}>
          <div className="divide-y divide-slate-100">
            {accounts.map(a => (
              <div key={a.id} className="flex items-start gap-4 px-5 py-5 hover:bg-slate-50/50 transition-colors">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `linear-gradient(135deg, ${NAVY}22, ${VIOLET}22)` }}>
                  <Building2 className="w-5 h-5" style={{ color: NAVY }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-[13.5px] font-bold text-slate-900">{a.label}</span>
                    {a.isDefault && (
                      <span className="inline-flex items-center gap-1 text-[9.5px] font-bold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: GOLD + "25", color: "#92400e" }}>
                        <Star className="w-2.5 h-2.5" /> Default
                      </span>
                    )}
                    <Pill color="indigo">{a.currency}</Pill>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                    {[
                      { label: "SWIFT",       value: a.swift,       mono: true },
                      { label: "IBAN",        value: a.iban.slice(0, 12) + "…", mono: true },
                      { label: "IFSC",        value: a.ifsc || "—", mono: true },
                      { label: "Added",       value: a.addedAt,     mono: false },
                    ].map(f => (
                      <div key={f.label}>
                        <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">{f.label}</div>
                        <div className={`text-[12px] font-semibold text-slate-700${f.mono ? " font-mono" : ""}`}>{f.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {!a.isDefault && (
                    <button onClick={() => setDefault(a.id)}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-slate-200 hover:border-amber-300 text-slate-500 hover:text-amber-700 transition-colors flex items-center gap-1">
                      <Star className="w-3 h-3" /> Set default
                    </button>
                  )}
                  <button onClick={() => startEdit(a)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                    <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  {!a.isDefault && (
                    <button onClick={() => remove(a.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-50 transition-colors">
                      <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-rose-500" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Security notice */}
        <div className="rounded-2xl p-5 border border-emerald-200 bg-emerald-50/50 flex gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: EMERALD }} />
          <div>
            <div className="text-[12.5px] font-bold text-emerald-900 mb-1">Security & Compliance</div>
            <p className="text-[11.5px] text-emerald-800 leading-relaxed">
              Bank account details are encrypted at rest. Only Super Admins can view or modify receiving accounts.
              Payment requests must be approved by both Super Admin and Client before any funds transfer.
              All transactions generate an immutable audit trail with timestamps and approver identities.
            </p>
          </div>
        </div>

        {/* International payment note */}
        <div className="rounded-2xl p-5 border border-amber-200 bg-amber-50/50 flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <div className="text-[12.5px] font-bold text-amber-900 mb-1">International Wire Transfer — FEMA Compliance</div>
            <p className="text-[11.5px] text-amber-800 leading-relaxed">
              All inward remittances are reported under FEMA (Foreign Exchange Management Act) 1999.
              USD payments from international clients are credited in INR at the prevailing RBI reference rate.
              Rudlyn's AD (Authorised Dealer) bank handles all FEMA filings automatically.
            </p>
          </div>
        </div>
      </Section>
    </div>
  );
}
