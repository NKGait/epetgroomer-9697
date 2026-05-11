import { useEffect } from "react";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";
import { Heart, Target, Users } from "lucide-react";

export default function AboutPage() {
  useEffect(() => {
    document.title = "Σχετικά | ePetGroomers";
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <PublicNav />
      <main className="flex-1">
        <section className="max-w-3xl mx-auto px-4 pt-12 pb-16">
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#111111] mb-4">
            Σχετικά με το ePetGroomers
          </h1>
          <p className="text-base text-[#6B7280] leading-relaxed mb-10 max-w-2xl">
            Το ePetGroomers είναι η πρώτη ελληνική πλατφόρμα που συνδέει ιδιοκτήτες κατοικιδίων
            με επαγγελματίες groomers. Στόχος μας είναι να κάνουμε τον καλλωπισμό κατοικιδίων
            εύκολο, αξιόπιστο και προσβάσιμο σε όλη την Ελλάδα.
          </p>

          <div className="grid sm:grid-cols-3 gap-6 mb-12">
            {[
              {
                icon: Target,
                title: "Η Αποστολή μας",
                desc: "Να εκσυγχρονίσουμε τον κλάδο του pet grooming στην Ελλάδα, δίνοντας στους επαγγελματίες ψηφιακά εργαλεία και στους ιδιοκτήτες εύκολη πρόσβαση.",
              },
              {
                icon: Heart,
                title: "Αγάπη για τα Ζώα",
                desc: "Κάθε υπηρεσία στην πλατφόρμα μας αφορά την ευημερία των κατοικιδίων. Συνεργαζόμαστε μόνο με πιστοποιημένους επαγγελματίες.",
              },
              {
                icon: Users,
                title: "Κοινότητα",
                desc: "Χτίζουμε μια κοινότητα groomers και ιδιοκτητών που μοιράζονται την ίδια αγάπη για τα κατοικίδια.",
              },
            ].map((item, i) => (
              <div key={i} className="bg-white border border-black/10 rounded-lg p-5">
                <div className="w-10 h-10 rounded-lg bg-[#0F766E]/10 flex items-center justify-center mb-3">
                  <item.icon className="w-5 h-5 text-[#0F766E]" />
                </div>
                <h3 className="font-semibold text-sm text-[#111111] mb-1">{item.title}</h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-black/10 rounded-lg p-6">
            <h2 className="text-lg font-bold text-[#111111] mb-3">Η Ιστορία μας</h2>
            <p className="text-sm text-[#6B7280] leading-relaxed mb-3">
              Το ePetGroomers ξεκίνησε το 2026 από μια ομάδα που αγαπά τα ζώα και την τεχνολογία.
              Παρατηρήσαμε ότι οι περισσότεροι groomers στην Ελλάδα διαχειρίζονται τα ραντεβού τους
              χειροκίνητα — σε χαρτί ή μέσω τηλεφωνικών κλήσεων.
            </p>
            <p className="text-sm text-[#6B7280] leading-relaxed">
              Δημιουργήσαμε μια πλατφόρμα που λύνει αυτό το πρόβλημα: ψηφιακή ατζέντα, online
              κρατήσεις, διαχείριση πελατών και πληρωμές — όλα σε ένα μέρος. Παράλληλα, δίνουμε
              στους ιδιοκτήτες κατοικιδίων τη δυνατότητα να βρουν και να κλείσουν ραντεβού εύκολα.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
