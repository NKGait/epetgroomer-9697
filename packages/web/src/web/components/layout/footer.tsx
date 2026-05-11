import { Scissors } from "lucide-react";

const LINKS = [
  { href: "/about", label: "Σχετικά" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Επικοινωνία" },
  { href: "/privacy", label: "Πολιτική Απορρήτου" },
  { href: "/cookies", label: "Πολιτική Cookies" },
  { href: "/terms-of-use", label: "Όροι Χρήσης" },
  { href: "/terms-of-service", label: "Όροι Υπηρεσίας" },
];

export default function Footer() {
  return (
    <footer className="border-t border-black/5 bg-white">
      <div className="max-w-5xl mx-auto px-4 py-10 lg:py-14">
        {/* Top section */}
        <div className="grid sm:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-md bg-[#0F766E] flex items-center justify-center">
                <Scissors className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold text-sm tracking-tight text-[#111111]">ePetGroomers</span>
            </div>
            <p className="text-xs text-[#6B7280] leading-relaxed max-w-[220px]">
              Η πλατφόρμα κρατήσεων και διαχείρισης για pet groomers στην Ελλάδα.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-xs font-semibold text-[#111111] uppercase tracking-wider mb-3">
              Χρήσιμοι Σύνδεσμοι
            </h3>
            <ul className="space-y-2">
              {LINKS.slice(0, 4).map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-xs text-[#6B7280] hover:text-[#0F766E] transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-semibold text-[#111111] uppercase tracking-wider mb-3">
              Νομικά
            </h3>
            <ul className="space-y-2">
              {LINKS.slice(4).map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-xs text-[#6B7280] hover:text-[#0F766E] transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-black/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-[#6B7280]">© 2026 ePetGroomers.gr</span>
          <div className="flex items-center gap-4">
            <a
              href="/business"
              className="text-xs text-[#6B7280] hover:text-[#0F766E] transition-colors duration-200"
            >
              Για Επαγγελματίες
            </a>
            <span className="text-xs text-[#6B7280]">Made in Greece 🇬🇷</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
