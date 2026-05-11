import { Scissors } from "lucide-react";

export default function PublicNav() {
  return (
    <header>
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-black/5">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-[#0F766E] flex items-center justify-center">
              <Scissors className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm tracking-tight text-[#111111]">ePetGroomers</span>
          </a>
          <div className="flex items-center gap-4">
            <a
              href="/business"
              className="text-xs text-[#6B7280] hover:text-[#111111] transition-colors duration-200 hidden sm:inline"
            >
              Για Επαγγελματίες
            </a>
            <a
              href="/sign-in"
              className="text-sm text-[#6B7280] hover:text-[#111111] transition-colors duration-200"
            >
              Σύνδεση
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}
