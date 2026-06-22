import type { Metadata } from "next";
import Sidebar from "@/components/layout/Sidebar";

export const metadata: Metadata = {
  title: "ForgeMind AI — Industrial Intelligence Platform",
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#030712" }}>
      <Sidebar />
      <main className="flex-1 overflow-y-auto min-w-0 relative">
        {children}
      </main>
    </div>
  );
}
