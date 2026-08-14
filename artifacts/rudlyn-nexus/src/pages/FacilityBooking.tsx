import { useState } from "react";
import { Link } from "wouter";
import {
  Building2, MapPin, Calendar, Clock, Users, Monitor,
  Wifi, Coffee, CheckCircle2, X, ArrowRight, Plus,
  Car, Dumbbell, ChevronRight, Zap, Shield,
} from "lucide-react";
import PageBanner, { StatCard, SectionCard, B, IMGS } from "@/components/ui/PageBanner";
import { FormCard, Field, inputCls, PrimarySubmitBtn, SecondaryBtn } from "@/components/ui/DetailScaffold";
import { useToast } from "@/hooks/use-toast";

type BookingType = "desk" | "room" | "parking";

type Booking = {
  id: string; type: BookingType; location: string; space: string;
  date: string; from: string; to: string; status: "Confirmed" | "Pending" | "Cancelled";
};

const OFFICES = [
  { id: "mumbai",    label: "Mumbai — BKC",         floors: ["Floor 12", "Floor 11", "Floor 10"],  desks: 42, rooms: 8 },
  { id: "bangalore", label: "Bangalore — Whitefield", floors: ["Floor 5", "Floor 4"],               desks: 67, rooms: 12 },
  { id: "hyderabad", label: "Hyderabad — HITEC City", floors: ["Floor 8", "Floor 7"],               desks: 55, rooms: 10 },
  { id: "delhi",     label: "Delhi — Gurugram",       floors: ["Floor 3"],                          desks: 28, rooms: 5 },
];

const ROOMS = [
  { id: "bravo",   label: "Bravo",   cap: 4,  amenities: ["Video conf", "Whiteboard", "AC"],        available: true  },
  { id: "charlie", label: "Charlie", cap: 8,  amenities: ["Video conf", "Display screen", "AC", "Catering"], available: true  },
  { id: "delta",   label: "Delta",   cap: 12, amenities: ["Video conf", "Projector", "AC"],         available: false },
  { id: "echo",    label: "Echo",    cap: 6,  amenities: ["Video conf", "Whiteboard", "AC"],         available: true  },
  { id: "foxtrot", label: "Foxtrot", cap: 20, amenities: ["Stage", "Projector", "PA system", "AC"], available: true  },
];

const SEED_BOOKINGS: Booking[] = [
  { id: "FAC-0041", type: "desk",    location: "Mumbai — BKC",  space: "Floor 12 · Desk 12-C4", date: "3 Sep 2026", from: "09:00", to: "18:00", status: "Confirmed" },
  { id: "FAC-0038", type: "room",    location: "Mumbai — BKC",  space: "Charlie (8 pax)",       date: "1 Sep 2026", from: "14:00", to: "16:00", status: "Confirmed" },
  { id: "FAC-0035", type: "parking", location: "Mumbai — BKC",  space: "Parking B-12",           date: "28 Aug 2026", from: "09:00", to: "19:00", status: "Confirmed" },
];

const AMENITY_ICON: Record<string, any> = {
  "Video conf": Monitor, "Whiteboard": Monitor, "Display screen": Monitor,
  "Projector": Monitor, "AC": Zap, "Catering": Coffee, "Stage": Users,
  "PA system": Wifi, "Wi-Fi": Wifi,
};

const FACILITIES = [
  { icon: Dumbbell, label: "Gym (Floor 2)",         time: "6 AM – 10 PM",  note: "Book a session" },
  { icon: Coffee,   label: "Cafeteria (Floor 1)",   time: "8 AM – 9 PM",   note: "No booking needed" },
  { icon: Car,      label: "Parking (Basement B)",  time: "7 AM – 11 PM",  note: "Book via Parking tab" },
  { icon: Wifi,     label: "High-speed Wi-Fi",       time: "24 × 7",        note: "Password at front desk" },
  { icon: Shield,   label: "Visitor Management",    time: "9 AM – 6 PM",   note: "Register guests" },
];

export default function FacilityBooking() {
  const { toast } = useToast();
  const [tab, setTab] = useState<BookingType>("desk");
  const [office, setOffice] = useState("mumbai");
  const [floor, setFloor] = useState("Floor 12");
  const [date, setDate] = useState("");
  const [from, setFrom] = useState("09:00");
  const [to, setTo] = useState("18:00");
  const [selectedRoom, setSelectedRoom] = useState("bravo");
  const [bookings, setBookings] = useState<Booking[]>(SEED_BOOKINGS);

  const selectedOffice = OFFICES.find(o => o.id === office)!;

  const confirm = () => {
    if (!date) { toast({ title: "Select a date first" }); return; }
    const id = `FAC-${String(Math.floor(Math.random() * 900) + 100)}`;
    const space = tab === "desk"
      ? `${floor} · Desk auto-assigned`
      : tab === "room"
        ? `${ROOMS.find(r => r.id === selectedRoom)?.label} (${ROOMS.find(r => r.id === selectedRoom)?.cap} pax)`
        : "Parking slot — auto-assigned";
    setBookings(xs => [{ id, type: tab, location: selectedOffice.label, space, date: new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }), from, to, status: "Confirmed" }, ...xs]);
    toast({ title: `${id} confirmed`, description: `${space} · ${date}` });
  };

  return (
    <div style={{ backgroundColor: B.bg, minHeight: "100%" }}>
      <PageBanner
        title="eFACILITY"
        subtitle="Book your desk · Reserve meeting rooms · Manage parking · Workplace services"
        image={IMGS.dashboard}
        badge={{ label: "Workplace Management" }}
        actions={
          <button onClick={() => setDate(new Date().toISOString().split("T")[0])}
            className="flex items-center gap-1.5 text-[11px] font-bold text-white/80 hover:text-white px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/40 transition-all">
            <Plus className="w-3.5 h-3.5" /> Book for Today
          </button>
        }
      />

      <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="My Bookings"      value={String(bookings.filter(b => b.status !== "Cancelled").length)} icon={Calendar}  color={B.primary} sub="Active this month" />
          <StatCard label="Available Desks"  value={String(selectedOffice.desks)}  icon={Monitor}   color="#059669" sub={`${selectedOffice.label.split("—")[0].trim()} today`} />
          <StatCard label="Meeting Rooms"    value={String(ROOMS.filter(r => r.available).length)} icon={Users}    color="#7C3AED" sub="Available now" />
          <StatCard label="Office Occupancy" value="68%"                           icon={Building2} color="#D97706" sub="MUM · BKC today" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">

            {/* Office picker */}
            <FormCard title="Select Office">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {OFFICES.map(o => (
                  <button key={o.id} onClick={() => { setOffice(o.id); setFloor(o.floors[0]); }}
                    className="p-3 rounded-xl border-2 text-left transition-all"
                    style={office === o.id
                      ? { borderColor: B.primary, backgroundColor: B.primary + "0D" }
                      : { borderColor: "#e2e8f0", backgroundColor: "white" }}>
                    <Building2 className="w-4 h-4 mb-2" style={{ color: office === o.id ? B.primary : "#94a3b8" }} />
                    <p className="text-[11.5px] font-black text-slate-800 leading-snug">{o.label.split("—")[0].trim()}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{o.label.split("—")[1]?.trim()}</p>
                    <p className="text-[10px] text-slate-400">{o.desks} desks · {o.rooms} rooms</p>
                  </button>
                ))}
              </div>
            </FormCard>

            {/* Booking type tabs */}
            <div className="flex gap-2">
              {([
                { key: "desk",    label: "Hot Desk",       icon: Monitor },
                { key: "room",    label: "Meeting Room",   icon: Users },
                { key: "parking", label: "Parking",        icon: Car },
              ] as const).map(t => (
                <button key={t.key} onClick={() => setTab(t.key)}
                  className="flex items-center gap-1.5 text-[12px] font-bold px-4 py-2 rounded-xl border-2 transition-all"
                  style={tab === t.key
                    ? { borderColor: B.primary, backgroundColor: B.primary, color: "white" }
                    : { borderColor: "#e2e8f0", backgroundColor: "white", color: "#64748b" }}>
                  <t.icon className="w-3.5 h-3.5" /> {t.label}
                </button>
              ))}
            </div>

            {/* Booking form */}
            <FormCard title={tab === "desk" ? "Book a Desk" : tab === "room" ? "Reserve a Meeting Room" : "Reserve Parking"}>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field label="Date" required>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <input type="date" value={date} onChange={e => setDate(e.target.value)} className={`${inputCls} pl-10`} min={new Date().toISOString().split("T")[0]} />
                    </div>
                  </Field>
                  <Field label="From">
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <input type="time" value={from} onChange={e => setFrom(e.target.value)} className={`${inputCls} pl-10`} />
                    </div>
                  </Field>
                  <Field label="To">
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <input type="time" value={to} onChange={e => setTo(e.target.value)} className={`${inputCls} pl-10`} />
                    </div>
                  </Field>
                </div>

                {tab === "desk" && (
                  <Field label="Floor preference">
                    <div className="flex flex-wrap gap-2">
                      {selectedOffice.floors.map(f => (
                        <button key={f} onClick={() => setFloor(f)}
                          className="text-[12px] font-bold px-3 py-1.5 rounded-xl border-2 transition-all"
                          style={floor === f
                            ? { borderColor: B.primary, backgroundColor: B.primary + "0D", color: B.primary }
                            : { borderColor: "#e2e8f0", color: "#64748b" }}>
                          {f}
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-2">Desk assignment is automatic within your preferred floor. Hot desks are first-come, first-served.</p>
                  </Field>
                )}

                {tab === "room" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ROOMS.map(r => (
                      <button key={r.id} onClick={() => r.available && setSelectedRoom(r.id)}
                        className={`text-left p-3.5 rounded-xl border-2 transition-all ${!r.available ? "opacity-40 cursor-not-allowed" : ""}`}
                        style={selectedRoom === r.id && r.available
                          ? { borderColor: B.primary, backgroundColor: B.primary + "0D" }
                          : { borderColor: "#e2e8f0", backgroundColor: r.available ? "white" : "#f8fafc" }}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" style={{ color: selectedRoom === r.id ? B.primary : "#94a3b8" }} />
                            <span className="text-[13px] font-black text-slate-800">{r.label}</span>
                          </div>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${r.available ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
                            {r.available ? `${r.cap} pax · Free` : "Booked"}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {r.amenities.map(a => (
                            <span key={a} className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">{a}</span>
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {tab === "parking" && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Car className="w-5 h-5" style={{ color: B.primary }} />
                      <p className="text-[13px] font-bold text-slate-800">Basement B — Vehicle Parking</p>
                    </div>
                    <p className="text-[12px] text-slate-500 leading-relaxed">
                      12 slots available today. A spot in Basement B will be auto-assigned. Entry via Gate 2 — show your booking confirmation to security.
                    </p>
                    <Field label="Vehicle registration number" hint="e.g. MH 01 AB 1234">
                      <input className={inputCls} placeholder="MH 01 AB 1234" />
                    </Field>
                  </div>
                )}

                <div className="flex gap-3 justify-end pt-2 border-t border-slate-100">
                  <PrimarySubmitBtn onClick={confirm}>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Booking
                    </span>
                  </PrimarySubmitBtn>
                </div>
              </div>
            </FormCard>

            {/* My bookings */}
            <FormCard title="My Upcoming Bookings">
              {bookings.filter(b => b.status !== "Cancelled").length === 0 ? (
                <p className="text-[12px] text-slate-400 text-center py-8">No upcoming bookings</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {bookings.filter(b => b.status !== "Cancelled").map(b => {
                    const icon = b.type === "room" ? Users : b.type === "parking" ? Car : Monitor;
                    const color = b.type === "room" ? "#7C3AED" : b.type === "parking" ? "#D97706" : B.primary;
                    const Icon = icon;
                    return (
                      <div key={b.id} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0 group">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: color + "12" }}>
                          <Icon className="w-4 h-4" style={{ color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[10px] font-mono font-bold text-slate-400">{b.id}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">{b.status}</span>
                          </div>
                          <p className="text-[13px] font-bold text-slate-800">{b.space}</p>
                          <p className="text-[11.5px] text-slate-500">{b.location} · {b.date} · {b.from}–{b.to}</p>
                        </div>
                        <button onClick={() => setBookings(xs => xs.map(x => x.id === b.id ? { ...x, status: "Cancelled" } : x))}
                          className="text-[10.5px] font-bold text-rose-400 hover:text-rose-600 transition-colors shrink-0">
                          Cancel
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </FormCard>
          </div>

          {/* Right rail */}
          <div className="space-y-5">

            {/* Today's office */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-4 h-4" style={{ color: B.primary }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Today's Office</h3>
              </div>
              <div className="rounded-xl overflow-hidden mb-3">
                <img src={IMGS.dashboard} alt="Office" className="w-full h-28 object-cover" />
              </div>
              <p className="text-[13px] font-black text-slate-800">Mumbai HQ — BKC</p>
              <p className="text-[11.5px] text-slate-500 mt-0.5">Marathon Futurex, 12th Floor, BKC, Mumbai – 400051</p>
              <div className="mt-3 space-y-1.5 text-[11.5px] text-slate-500">
                <div className="flex justify-between"><span>Occupancy today</span><span className="font-bold text-slate-700">68% (29/42 desks)</span></div>
                <div className="flex justify-between"><span>Open time</span><span className="font-bold text-slate-700">7:00 AM – 11:00 PM</span></div>
                <div className="flex justify-between"><span>Parking available</span><span className="font-bold text-emerald-600">12 slots</span></div>
              </div>
            </div>

            {/* Facilities */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-4 h-4" style={{ color: B.gold }} />
                <h3 className="text-[12.5px] font-black text-slate-800 uppercase tracking-wider">Office Facilities</h3>
              </div>
              <div className="space-y-2.5">
                {FACILITIES.map(f => (
                  <div key={f.label} className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: B.primary + "10" }}>
                      <f.icon className="w-3.5 h-3.5" style={{ color: B.primary }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-slate-700">{f.label}</p>
                      <p className="text-[10.5px] text-slate-400">{f.time} · {f.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick links */}
            <div className="rounded-2xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${B.dk} 0%, ${B.primary} 100%)` }}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-3">Related</p>
              {[
                { label: "Raise IT Ticket",  href: "/helpdesk/new",   icon: Zap },
                { label: "Travel & Visa",    href: "/travel",          icon: Building2 },
                { label: "HR Services",      href: "/hr-services",     icon: Users },
              ].map(l => (
                <Link key={l.href} href={l.href}>
                  <div className="flex items-center gap-2 py-2 hover:bg-white/10 rounded-lg px-1 -mx-1 transition-colors cursor-pointer group">
                    <l.icon className="w-3.5 h-3.5 text-white/60 group-hover:text-white transition-colors" />
                    <span className="text-[12px] text-white/75 group-hover:text-white transition-colors flex-1">{l.label}</span>
                    <ArrowRight className="w-3 h-3 text-white/30 group-hover:text-white transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
