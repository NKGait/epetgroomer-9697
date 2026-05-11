import { useLocation, Link } from "wouter";
import { authClient } from "@/lib/auth";
import {
  LayoutDashboard,
  Calendar,
  Scissors,
  Users,
  TrendingUp,
  Settings,
  LogOut,
  Menu,
  X,
  Globe,
} from "lucide-react";
import { useState, useEffect } from "react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/calendar", label: "Calendar", icon: Calendar },
  { href: "/dashboard/services", label: "Services", icon: Scissors },
  { href: "/dashboard/clients", label: "Clients", icon: Users },
  { href: "/dashboard/finances", label: "Finances", icon: TrendingUp },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

// Bottom nav shows only first 5 items on mobile
const MOBILE_NAV = NAV_ITEMS.slice(0, 5);

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const [lang, setLang] = useState<"el" | "en">("el");

  useEffect(() => {
    const saved = localStorage.getItem("epg-lang");
    if (saved === "en") setLang("en");
  }, []);

  const toggleLang = () => {
    const next = lang === "el" ? "en" : "el";
    setLang(next);
    localStorage.setItem("epg-lang", next);
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    window.location.href = "/sign-in";
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") return location === "/dashboard";
    return location.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 border-r border-black/10 fixed h-screen bg-white">
        <div className="p-5 border-b border-black/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-[#0F766E] flex items-center justify-center">
                <Scissors className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-sm tracking-tight">ePetGroomers</span>
            </div>
            <button
              onClick={toggleLang}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium text-[#6B7280] hover:bg-black/5 transition-all duration-200"
              title="Switch language"
            >
              <Globe className="w-3 h-3" />
              <span className={lang === "el" ? "font-bold text-[#0F766E]" : ""}>EL</span>
              <span className="text-black/20">|</span>
              <span className={lang === "en" ? "font-bold text-[#0F766E]" : ""}>EN</span>
            </button>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 cursor-pointer ${
                    active
                      ? "bg-[#0F766E]/10 text-[#0F766E]"
                      : "text-[#6B7280] hover:text-[#111111] hover:bg-black/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-black/10">
          <div className="flex items-center gap-3 px-3 py-2 mb-1">
            <div className="w-7 h-7 rounded-full bg-[#0F766E]/10 flex items-center justify-center text-xs font-bold text-[#0F766E]">
              {session?.user?.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{session?.user?.name || "User"}</p>
              <p className="text-xs text-[#6B7280] truncate">{session?.user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-[#6B7280] hover:text-[#111111] hover:bg-black/5 w-full transition-colors duration-200"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-60 pb-20 lg:pb-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-black/10 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#0F766E] flex items-center justify-center">
              <Scissors className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-sm">ePetGroomers</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLang}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium text-[#6B7280]"
            >
              <Globe className="w-3 h-3" />
              <span className={lang === "el" ? "font-bold text-[#0F766E]" : ""}>EL</span>
              <span className="text-black/20">|</span>
              <span className={lang === "en" ? "font-bold text-[#0F766E]" : ""}>EN</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-md hover:bg-black/5"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile slide-down menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-[53px] z-20 bg-white border-b border-black/10 p-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium ${
                      active
                        ? "bg-[#0F766E]/10 text-[#0F766E]"
                        : "text-[#6B7280] hover:bg-black/5"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </div>
                </Link>
              );
            })}
            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 px-4 py-3 rounded-md text-sm text-[#6B7280] hover:text-[#111111] hover:bg-black/5 w-full"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        )}

        <div className="p-4 lg:p-8 max-w-6xl">{children}</div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-black/10 z-30 flex">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link key={item.href} href={item.href} className="flex-1">
              <div className="flex flex-col items-center py-2 gap-0.5">
                <Icon
                  className={`w-5 h-5 ${active ? "text-[#0F766E]" : "text-[#6B7280]/60"}`}
                />
                <span
                  className={`text-[10px] font-medium ${
                    active ? "text-[#0F766E]" : "text-[#6B7280]/60"
                  }`}
                >
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
