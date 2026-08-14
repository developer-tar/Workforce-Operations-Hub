import { ReactNode, useEffect } from "react";
import { useLocation } from "wouter";
import AdminTopNav from "./AdminTopNav";
import { useAuth, adminCan, landingPathFor } from "@/lib/auth";

const ROUTE_SECTION: { match: (p: string) => boolean; section: string }[] = [
  { match: p => p === "/admin",                       section: "dashboard" },
  { match: p => p.startsWith("/admin/search"),        section: "search" },
  { match: p => p.startsWith("/admin/employees"),     section: "employees" },
  { match: p => p.startsWith("/admin/clients"),       section: "clients" },
  { match: p => p.startsWith("/admin/contracts"),     section: "clients" },
  { match: p => p.startsWith("/admin/talent-requests"),section:"recruitment" },
  { match: p => p.startsWith("/admin/recruitment"),   section: "recruitment" },
  { match: p => p.startsWith("/admin/onboarding"),    section: "onboarding" },
  { match: p => p.startsWith("/admin/performance"),   section: "performance" },
  { match: p => p.startsWith("/admin/leave"),         section: "leave" },
  { match: p => p.startsWith("/admin/timesheet"),    section: "timesheet" },
  { match: p => p.startsWith("/admin/payroll"),       section: "payroll" },
  { match: p => p.startsWith("/admin/salaries"),      section: "salaries" },
  { match: p => p.startsWith("/admin/billing"),       section: "billing" },
  { match: p => p.startsWith("/admin/invoices"),      section: "invoices" },
  { match: p => p.startsWith("/admin/compliance"),    section: "compliance" },
  { match: p => p.startsWith("/admin/policies"),      section: "policies" },
  { match: p => p.startsWith("/admin/reports"),       section: "reports" },
  { match: p => p.startsWith("/admin/users"),         section: "users" },
  { match: p => p.startsWith("/admin/notifications"), section: "dashboard" },
  { match: p => p.startsWith("/admin/settings"),          section: "settings" },
  { match: p => p.startsWith("/admin/payment-methods"),  section: "payment-methods" },
  { match: p => p.startsWith("/admin/payment-requests"), section: "payment-requests" },
  { match: p => p.startsWith("/admin/bank-accounts"),    section: "bank-accounts" },
  { match: p => p.startsWith("/admin/hr-promotions"),    section: "hr-promotions" },
  { match: p => p.startsWith("/admin/reimbursements"),   section: "reimbursements" },
  { match: p => p.startsWith("/admin/helpdesk"),          section: "helpdesk" },
  { match: p => p.startsWith("/admin/records"),           section: "records" },
  { match: p => p.startsWith("/admin/hr-requests"),       section: "hr-requests" },
  { match: p => p.startsWith("/admin/document-requests"), section: "document-requests" },
  { match: p => p.startsWith("/admin/travel-requests"),   section: "travel-requests" },
  { match: p => p.startsWith("/admin/exit-management"),   section: "exit-management" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [location, navigate] = useLocation();

  useEffect(() => {
    if (!session || session.role !== "admin") return;
    const entry = ROUTE_SECTION.find(r => r.match(location));
    if (!entry) return;
    if (!adminCan(session, entry.section)) {
      navigate(landingPathFor(session), { replace: true });
    }
  }, [location, session, navigate]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#F4F7FB] text-[#0F172A]">
      <AdminTopNav />
      <main className="flex-1 overflow-y-auto min-h-0">{children}</main>
    </div>
  );
}
