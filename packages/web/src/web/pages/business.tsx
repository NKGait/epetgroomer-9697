import { useEffect } from "react";
import { useLocation } from "wouter";
import { authClient } from "@/lib/auth";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Users,
  CreditCard,
  Clock,
  Link2,
  
  Megaphone,
  
  BarChart3,
  ChevronRight,
  Star,
  Check,
} from "lucide-react";

const FEATURES = [
  {
    icon: Calendar,
    title: "Ηλεκτρονική Ατζέντα",
    desc: "Ημερήσια & εβδομαδιαία προβολή. Κλικ για κράτηση. Διαχειρίσου ραντεβού με ευκολία και μηδέν χαρτιά.",
    span: true,
  },
  {
    icon: Users,
    title: "Ψηφιακό Πελατολόγιο",
    desc: "Αποθήκευσε στοιχεία πελατών, προφίλ κατοικιδίων, ιστορικό ραντεβού και σημειώσεις συμπεριφοράς.",
    span: true,
  },
  {
    icon: CreditCard,
    title: "Online Πληρωμές από Πελάτες",
    desc: "Δέξου πληρωμές online μέσω Stripe. Ασφαλείς συναλλαγές χωρίς μετρητά.",
    span: false,
  },
  {
    icon: Clock,
    title: "Κρατήσεις 24/7",
    desc: "Οι πελάτες κλείνουν μόνοι τους ραντεβού ακόμα κι όταν εσύ δουλεύεις ή κοιμάσαι.",
    span: false,
  },
  {
    icon: Link2,
    title: "Εξατομικευμένο Booking Link",
    desc: "Μοναδικός σύνδεσμος κράτησης για Instagram, Facebook και TikTok bio.",
    span: false,
  },
  {
    icon: Megaphone,
    title: "Marketing & Social Media",
    desc: "Εμφανίσου στα social media του ePetGroomers και αύξησε την προβολή σου δωρεάν.",
    span: false,
  },
  {
    icon: BarChart3,
    title: "Στατιστικά & Αναφορές",
    desc: "Παρακολούθησε έσοδα, κρατήσεις, no-shows και τάσεις. Γνώρισε τους αριθμούς σου.",
    span: false,
  },
];

export default function BusinessLandingPage() {
  const [, navigate] = useLocation();
  const { data: session } = authClient.useSession();

  useEffect(() => {
    document.title = "Για Επαγγελματίες Groomers | ePetGroomers";
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <PublicNav />

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-4 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0F766E]/10 text-[#0F766E] text-xs font-medium mb-6">
              <Star className="w-3 h-3" /> Φτιαγμένο για Έλληνες Pet Groomers
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] mb-5 text-[#111111]">
              Διαχειρίσου την επιχείρησή σου{" "}
              <span className="text-[#0F766E]">χωρίς κόπο</span>
            </h1>
            <p className="text-base lg:text-lg text-[#6B7280] leading-relaxed mb-8 max-w-lg">
              Ατζέντα, κρατήσεις, πελατολόγιο και πληρωμές — ό,τι χρειάζεσαι σε ένα
              dashboard. Ξεκίνα σε λιγότερο από 5 λεπτά.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              {session?.user ? (
                <Button
                  onClick={() => navigate("/dashboard")}
                  className="bg-[#0F766E] hover:bg-[#115E59] text-white px-6 py-5 text-sm"
                >
                  Dashboard <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => navigate("/sign-up")}
                    className="bg-[#0F766E] hover:bg-[#115E59] text-white px-6 py-5 text-sm"
                  >
                    Ξεκίνα Δωρεάν <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate("/sign-in")}
                    className="px-6 py-5 text-sm border-black/10"
                  >
                    Σύνδεση στο dashboard
                  </Button>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="border-t border-black/5 bg-white">
          <div className="max-w-5xl mx-auto px-4 py-16 lg:py-20">
            <h2 className="text-2xl font-bold tracking-tight mb-2 text-[#111111]">Όλα τα Εργαλεία που Χρειάζεσαι</h2>
            <p className="text-sm text-[#6B7280] mb-10">Επαγγελματικά εργαλεία σχεδιασμένα για pet groomers</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES.map((f, i) => {
                const Icon = f.icon;
                return (
                  <div
                    key={i}
                    className="bg-[#FAFAF9] border border-black/[0.06] rounded-xl p-6 hover:border-[#0F766E]/20 hover:shadow-sm transition-all duration-200"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#0F766E]/10 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-[#0F766E]" />
                    </div>
                    <h3 className="font-semibold text-[15px] text-[#111111] mb-1.5">{f.title}</h3>
                    <p className="text-xs text-[#6B7280] leading-relaxed">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="max-w-5xl mx-auto px-4 py-16 lg:py-20">
          <h2 className="text-2xl font-bold tracking-tight mb-2 text-center text-[#111111]">Απλή Τιμολόγηση</h2>
          <p className="text-sm text-[#6B7280] mb-10 text-center">Ξεκίνα δωρεάν, αναβάθμισε όταν μεγαλώσεις</p>
          <div className="grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div className="bg-white border border-black/10 rounded-xl p-6">
              <h3 className="font-bold text-lg text-[#111111] mb-1">Free</h3>
              <p className="text-3xl font-bold text-[#111111] mb-1">
                €0<span className="text-sm font-normal text-[#6B7280]">/μήνα</span>
              </p>
              <p className="text-xs text-[#6B7280] mb-5">Έως 30 κρατήσεις/μήνα</p>
              <ul className="space-y-2 mb-6">
                {["Ηλεκτρονική ατζέντα", "Πελατολόγιο", "Διαχείριση υπηρεσιών", "Βασικά στατιστικά"].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-[#111111]/70">
                    <Check className="w-3 h-3 text-[#0F766E]" /> {f}
                  </li>
                ))}
              </ul>
              <Button onClick={() => navigate("/sign-up")} variant="outline" className="w-full border-black/10">
                Ξεκίνα
              </Button>
            </div>
            <div className="bg-white border-2 border-[#0F766E] rounded-xl p-6 relative">
              <div className="absolute -top-3 left-4 px-2 py-0.5 bg-[#0F766E] text-white text-xs rounded-full font-medium">
                Δημοφιλές
              </div>
              <h3 className="font-bold text-lg text-[#111111] mb-1">Pro</h3>
              <p className="text-3xl font-bold text-[#111111] mb-1">
                €20<span className="text-sm font-normal text-[#6B7280]">/μήνα</span>
              </p>
              <p className="text-xs text-[#6B7280] mb-5">Απεριόριστες κρατήσεις</p>
              <ul className="space-y-2 mb-6">
                {[
                  "Ό,τι περιλαμβάνει το Free",
                  "Απεριόριστες κρατήσεις",
                  "Listing στο marketplace",
                  "Προτεραιότητα υποστήριξης",
                  "Προχωρημένα στατιστικά",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-[#111111]/70">
                    <Check className="w-3 h-3 text-[#0F766E]" /> {f}
                  </li>
                ))}
              </ul>
              <Button onClick={() => navigate("/sign-up")} className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white">
                Δοκίμασε Δωρεάν
              </Button>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-black/5 bg-white py-16 lg:py-20 text-center">
          <h2 className="text-2xl font-bold tracking-tight mb-3 text-[#111111]">Έτοιμος να ξεκινήσεις;</h2>
          <p className="text-sm text-[#6B7280] mb-6 max-w-md mx-auto">
            Γίνε μέλος των pet groomers σε όλη την Ελλάδα που εκσυγχρονίζουν την επιχείρησή τους.
            Δωρεάν εγγραφή, αναβάθμιση όταν χρειαστεί.
          </p>
          <Button onClick={() => navigate("/sign-up")} className="bg-[#0F766E] hover:bg-[#115E59] text-white px-8 py-5">
            Δημιούργησε Δωρεάν Λογαριασμό
          </Button>
        </section>
      </main>

      <Footer />
    </div>
  );
}
