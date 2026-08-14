import { ReactNode } from "react";
import ClientTopNav from "./ClientTopNav";

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#F4F7FB] text-[#0F172A]">
      <ClientTopNav />
      <main className="flex-1 overflow-y-auto min-h-0">{children}</main>
    </div>
  );
}
