import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import {
  CreditCard, Building2, Check, DollarSign, Calendar, Shield, Save,
  ArrowRight, ToggleLeft, ToggleRight
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, IMGS, B } from "@/components/ui/PageBanner";
import { INVOICES, SUBSCRIPTION, fmtUSD, fmtUSDK } from "@/lib/clientData";
import { saveClientMethod, getClientMethod } from "@/lib/paymentStore";
import { useAuth } from "@/lib/auth";

type PaymentType = "wire" | "card";
interface WireDetails { bankName: string; accountName: string; swift: string; iban: string; }
interface CardDetails { holder: string; number: string; expiry: string; cvv: string; }

export default function ClientPaymentMethod() {
  const { toast } = useToast();
  const { session } = useAuth();
  const clientCode = session?.clientCode ?? "HF";
  const [type, setType]       = useState<PaymentType>("wire");
  const [saved, setSaved]     = useState(false);
  const [autoPay, setAutoPay] = useState(false);
  const [wire, setWire]       = useState<WireDetails>({ bankName: "", accountName: "", swift: "", iban: "" });
  const [card, setCard]       = useState<CardDetails>({ holder: "", number: "", expiry: "", cvv: "" });

  // Load any previously saved method on mount so the page reflects reality.
  useEffect(() => {
    const stored = getClientMethod(clientCode);
    if (!stored) return;
    setType(stored.type);
    setSaved(true);
    setAutoPay(stored.autoPay);
    if (stored.type === "wire" && stored.wire) {
      setWire({
        bankName: stored.wire.bankName,
        accountName: stored.wire.accountName,
        swift: stored.wire.swift,
        iban: stored.wire.iban,
      });
    }
    if (stored.type === "card" && stored.card) {
      setCard({ holder: stored.card.holder, number: stored.card.last4, expiry: stored.card.expiry, cvv: "" });
    }
  }, [clientCode]);

  const outstanding      = INVOICES.filter(i => i.status === "due" || i.status === "overdue");
  const outstandingTotal = outstanding.reduce((s, i) => s + i.total, 0);

  const handleSave = () => {
    if (type === "wire" && (!wire.accountName.trim() || !wire.swift.trim() || !wire.iban.trim())) {
      toast({ title: "Please complete all required fields" }); return;
    }
    if (type === "card" && (!card.holder.trim() || !card.number.trim() || !card.expiry.trim())) {
      toast({ title: "Please complete all required fields" }); return;
    }
    setSaved(true);
    saveClientMethod(clientCode, {
      type,
      wire: type === "wire" ? { bankName: wire.bankName, accountName: wire.accountName, swift: wire.swift, iban: wire.iban } : undefined,
      card: type === "card" ? { holder: card.holder, last4: card.number.slice(-4), expiry: card.expiry } : undefined,
      autoPay,
      savedAt: new Date().toISOString(),
    });
    toast({
      title: "Payment method saved",
      description: `${type === "wire" ? "Wire Transfer" : "Card"} set as default · ${autoPay ? "Monthly auto-pay enabled" : "Manual pay only"}`,
    });
  };

  const handlePayNow = () => {
    if (!saved) {
      toast({ title: "Set up your payment method first", description: "Save your payment details below before initiating a payment." });
      return;
    }
    toast({
      title: "Payment initiated",
      description: `${fmtUSD(outstandingTotal)} · ${type === "wire" ? "International Wire Transfer · SWIFT: HDFCINBB" : "Card ****" + (card.number.slice(-4) || "XXXX")} · Ref: TXN-${Date.now()}`,
    });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="Payment Method & Auto-Pay"
        subtitle="Set up once · Pay monthly automatically or manually per invoice · All amounts in USD"
        image={IMGS.payroll}
        badge={{ label: saved ? "Method saved ✓" : "Setup required" }}
        variant="executive"
      />

      <div className="px-8 py-7 max-w-[920px] mx-auto space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Outstanding"  value={outstandingTotal > 0 ? fmtUSD(outstandingTotal) : "$0"} icon={DollarSign} color={outstandingTotal > 0 ? "#dc2626" : B.emerald} sub={`${outstanding.length} invoice${outstanding.length !== 1 ? "s" : ""}`} />
          <StatCard label="Next Invoice" value={`~${fmtUSDK(SUBSCRIPTION.monthlyRetainer)}`}            icon={Calendar}   color={B.primary}  sub="Due Jun 1 · estimated" />
          <StatCard label="Auto-Pay"     value={autoPay ? "Enabled" : "Disabled"}                        icon={autoPay ? ToggleRight : ToggleLeft} color={autoPay ? B.emerald : "#94a3b8"} sub="5th of each month" />
          <StatCard label="Method"       value={saved ? (type === "wire" ? "Wire" : "Card") : "None"}    icon={type === "wire" ? Building2 : CreditCard} color={saved ? B.primary : "#94a3b8"} sub={saved ? "Default" : "Not configured"} />
        </div>

        {/* Outstanding balance */}
        {outstandingTotal > 0 && (
          <div className="rounded-2xl p-5 border-2 border-amber-200 bg-amber-50">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-widest text-amber-700">Outstanding balance · Action required</div>
                <div className="text-[30px] font-black text-slate-900 mt-0.5">{fmtUSD(outstandingTotal)}</div>
                <div className="text-[11.5px] text-slate-600 mt-0.5">
                  {outstanding.map(i => i.number).join(" · ")} · Due {outstanding[0]?.due}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={handlePayNow}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-bold text-white shadow-md hover:opacity-90 transition-opacity"
                  style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>
                  <DollarSign className="w-4 h-4" /> Pay now
                </button>
                <Link href="/client/billing">
                  <span className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[12.5px] font-bold border border-slate-300 hover:bg-white transition-colors text-slate-700 cursor-pointer">
                    Invoices <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Auto-pay */}
        <SectionCard title="Auto-pay schedule">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1">
              <div className="text-[13px] font-bold text-slate-900">Monthly automatic payment</div>
              <div className="text-[11.5px] text-slate-500 mt-1 max-w-lg">
                Invoice generated on the 1st · Auto-charged on the 5th of each month · Email receipt within 24 hours · Cancel anytime.
              </div>
              {saved ? (
                <div className="text-[11.5px] mt-2">
                  <span className="font-semibold text-slate-700">Next charge:</span>
                  <span className="text-slate-600"> June 5, 2026 · ~{fmtUSDK(SUBSCRIPTION.monthlyRetainer)} (estimated)</span>
                </div>
              ) : (
                <div className="text-[11.5px] mt-2 font-semibold text-slate-500">
                  Unavailable until a payment method is configured
                </div>
              )}
            </div>
            <button
              onClick={() => {
                if (!saved) return;
                setAutoPay(v => {
                  const next = !v;
                  const stored = getClientMethod(clientCode);
                  if (stored) saveClientMethod(clientCode, { ...stored, autoPay: next });
                  return next;
                });
              }}
              disabled={!saved}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12.5px] font-bold transition-all shrink-0 border disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                borderColor: autoPay ? B.emerald : "#e2e8f0",
                backgroundColor: autoPay ? B.emerald + "12" : "white",
                color: autoPay ? B.emerald : "#64748b",
              }}>
              {autoPay ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
              {autoPay ? "Auto-pay on" : "Auto-pay off"}
            </button>
          </div>
          {saved && autoPay && (
            <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 text-[11.5px] text-emerald-800 flex items-start gap-2">
              <Check className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>Auto-pay is active. Your saved method is charged on the <strong>5th of each month</strong>. You'll receive a receipt by email after every transaction. You can disable this at any time.</span>
            </div>
          )}
        </SectionCard>

        {/* Payment method form */}
        <SectionCard
          title="Payment method"
          action={
            saved ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded" style={{ backgroundColor: "#d1fae5", color: "#065f46" }}>
                <Check className="w-2.5 h-2.5" /> Saved
              </span>
            ) : undefined
          }
        >
          {/* Type selector */}
          <div className="flex gap-3 mb-5">
            {([
              { k: "wire" as PaymentType, label: "Wire Transfer (International)", sub: "SWIFT · IBAN · Recommended", icon: Building2 },
              { k: "card" as PaymentType, label: "Credit / Debit Card",           sub: "Visa · Mastercard · Amex",   icon: CreditCard },
            ] as const).map(opt => (
              <button key={opt.k} onClick={() => setType(opt.k)}
                className="flex-1 flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left"
                style={{ borderColor: type === opt.k ? B.primary : "#e2e8f0", backgroundColor: type === opt.k ? B.primary + "07" : "white" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: type === opt.k ? B.primary + "15" : "#f1f5f9" }}>
                  <opt.icon className="w-5 h-5" style={{ color: type === opt.k ? B.primary : "#94a3b8" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] font-bold text-slate-900">{opt.label}</div>
                  <div className="text-[10.5px] text-slate-500">{opt.sub}</div>
                </div>
                {type === opt.k && <Check className="w-4 h-4 shrink-0" style={{ color: B.primary }} />}
              </button>
            ))}
          </div>

          {/* Wire fields */}
          {type === "wire" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: "Bank name",                    field: "bankName",    value: wire.bankName,    placeholder: "e.g. JPMorgan Chase · Barclays · HSBC",  required: false, mono: false },
                { label: "Account holder name",          field: "accountName", value: wire.accountName, placeholder: "Legal entity name as per bank",            required: true,  mono: false },
                { label: "SWIFT / BIC code",             field: "swift",       value: wire.swift,       placeholder: "e.g. CHASUS33 · BARCGB22",                required: true,  mono: true  },
                { label: "IBAN / Account number",        field: "iban",        value: wire.iban,        placeholder: "e.g. GB29NWBK60161331926819",             required: true,  mono: true  },
              ].map(f => (
                <div key={f.field}>
                  <label
                    htmlFor={`wire-field-${f.field}`}
                    className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                    {f.label}{f.required && <span className="text-rose-500 ml-0.5">*</span>}
                  </label>
                  <input
                    id={`wire-field-${f.field}`}
                    value={f.value}
                    onChange={e => setWire(w => ({ ...w, [f.field]: f.mono ? e.target.value.toUpperCase() : e.target.value }))}
                    placeholder={f.placeholder}
                    name={`rudlyn-wire-${f.field}`}
                    autoComplete="off"
                    className={`w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400${f.mono ? " font-mono" : ""}`}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Card fields */}
          {type === "card" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Cardholder name <span className="text-rose-500">*</span></label>
                <input value={card.holder} onChange={e => setCard(c => ({ ...c, holder: e.target.value }))}
                  placeholder="Name as it appears on the card"
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400" />
              </div>
              <div className="md:col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Card number <span className="text-rose-500">*</span></label>
                <input value={card.number} onChange={e => setCard(c => ({ ...c, number: e.target.value.replace(/\D/g, "").slice(0, 16) }))}
                  placeholder="1234 5678 9012 3456" maxLength={16}
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400 font-mono" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Expiry (MM/YY) <span className="text-rose-500">*</span></label>
                <input value={card.expiry} onChange={e => setCard(c => ({ ...c, expiry: e.target.value }))}
                  placeholder="MM/YY" maxLength={5}
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400 font-mono" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">CVV</label>
                <input value={card.cvv} onChange={e => setCard(c => ({ ...c, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                  placeholder="•••" maxLength={4} type="password"
                  className="w-full px-3 py-2.5 text-[12.5px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-slate-400 font-mono" />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 mt-5 pt-5 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 flex-1">
              <Shield className="w-3.5 h-3.5 shrink-0" style={{ color: B.emerald }} />
              Encrypted end-to-end · PCI-DSS compliant · Rudlyn does not store full card numbers or plain-text banking credentials.
            </div>
            <button onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[12.5px] font-bold text-white shadow-md hover:opacity-90 transition-opacity shrink-0"
              style={{ background: `linear-gradient(135deg, ${B.primary}, ${B.emerald})` }}>
              <Save className="w-3.5 h-3.5" /> Save payment method
            </button>
          </div>
        </SectionCard>

        {/* Rudlyn bank details */}
        <SectionCard title="Rudlyn's bank details · for wire transfers">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-3">Beneficiary</div>
              <div className="space-y-2">
                {[
                  { label: "Beneficiary", value: "Rudlyn Technology Pvt. Ltd.",          mono: false },
                  { label: "Bank",        value: "HDFC Bank · Hyderabad, India",          mono: false },
                  { label: "SWIFT",       value: "HDFCINBB",                              mono: true  },
                  { label: "Account",     value: "****4521 (full details on invoice)",    mono: true  },
                  { label: "IFSC",        value: "HDFC0000123",                           mono: true  },
                ].map(r => (
                  <div key={r.label} className="flex gap-2 text-[12px]">
                    <span className="text-slate-500 w-24 shrink-0 text-[11px]">{r.label}</span>
                    <span className={`font-bold text-slate-900${r.mono ? " font-mono" : ""}`}>{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-3">Payment details</div>
              <div className="space-y-2">
                {[
                  { label: "Currency",  value: "USD — United States Dollar" },
                  { label: "Terms",     value: "Net 30 · Wire Transfer" },
                  { label: "Reference", value: "Use invoice number in wire ref" },
                  { label: "Email",     value: "billing@rudlyn.com" },
                  { label: "Receipt",   value: "Email confirmation within 24h" },
                ].map(r => (
                  <div key={r.label} className="flex gap-2 text-[12px]">
                    <span className="text-slate-500 w-24 shrink-0 text-[11px]">{r.label}</span>
                    <span className="font-bold text-slate-900">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
