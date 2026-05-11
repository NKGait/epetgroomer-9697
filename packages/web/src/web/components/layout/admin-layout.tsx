import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { LayoutDashboard, Users, UserPlus, ArrowLeft, Scissors, Globe } from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [location] = useLocation();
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

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/groomers", label: "Groomers", icon: Users },
    { href: "/admin/create-groomer", label: "Add Groomer", icon: UserPlus },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex">
      {/* Sidebar */}
      <aside className="w-56 border-r border-black/5 flex flex-col bg-white fixed h-full z-40 hidden lg:flex">
        <div className="p-4 border-b border-black/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-[#0F766E] flex items-center justify-center">
                <Scissors className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="font-bold text-sm tracking-tight block">ePetGroomers</span>
                <span className="text-[10px] text-[#6B7280]">Admin Panel</span>
              </div>
            </div>
            <button
              onClick={toggleLang}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium text-[#6B7280] hover:bg-black/5 transition-all duration-200"
            >
              <Globe className="w-3 h-3" />
              <span className={lang === "el" ? "font-bold text-[#0F766E]" : ""}>EL</span>
              <span className="text-black/20">|</span>
              <span className={lang === "en" ? "font-bold text-[#0F766E]" : ""}>EN</span>
            </button>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {links.map((l) => {
            const active = location === l.href;
            return (
              <a
                key={l.href}
                href={l.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors duration-200 ${
                  active
                    ? "bg-[#0F766E]/10 text-[#0F766E]"
                    : "text-[#6B7280] hover:text-[#111111] hover:bg-black/[0.03]"
                }`}
              >
                <l.icon className="w-4 h-4" />
                {l.label}
              </a>
            );
          })}
        </nav>
        <div className="p-3 border-t border-black/5">
          <a
            href="/dashboard"
            className="flex items-center gap-2 px-3 py-2 text-xs text-[#6B7280] hover:text-[#111111] transition-colors duration-200"
          >
            <ArrowLeft className="w-3 h-3" /> Back to Dashboard
          </a>
        </div>
      </aside>

      {/* Mobile nav */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-black/5 px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#0F766E] flex items-center justify-center">
              <Scissors className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-xs">Admin</span>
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
            {links.map((l) => {
              const active = location === l.href;
              return (
                <a
                  key={l.href}
                  href={l.href}
                  className={`p-2 rounded-md ${active ? "bg-[#0F766E]/10 text-[#0F766E]" : "text-[#6B7280]"}`}
                >
                  <l.icon className="w-4 h-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main */}
      <main className="flex-1 lg:ml-56 pt-14 lg:pt-0">
        <div className="max-w-5xl mx-auto px-4 py-6 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
