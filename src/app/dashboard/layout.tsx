import Sidebar from "@/components/shared/sidebar";
import MobileNav from "@/components/shared/mobile-nav";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#F9F9FF] font-sans antialiased">
      {/* 280px Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area (Mobile pl-0, Desktop pl-[280px]) */}
      <div className="flex flex-1 flex-col pl-0 lg:pl-[280px] pb-[64px] lg:pb-0">
        <main className="flex-1">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar (Figma Authority) */}
      <MobileNav />
    </div>
  );
}
