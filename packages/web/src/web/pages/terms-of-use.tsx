import { useEffect } from "react";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";

export default function TermsOfUsePage() {
  useEffect(() => {
    document.title = "Όροι Χρήσης | ePetGroomers";
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <PublicNav />
      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-4 pt-12 pb-16">
          <h1 className="text-3xl font-bold tracking-tight text-[#111111] mb-6">Όροι Χρήσης</h1>
          <div className="bg-white border border-black/10 rounded-lg p-6 lg:p-8 space-y-5 text-sm text-[#6B7280] leading-relaxed">
            <p>Τελευταία ενημέρωση: Απρίλιος 2026</p>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">1. Αποδοχή Όρων</h2>
              <p>
                Με τη χρήση του ιστότοπου epetgroomers.gr, αποδέχεστε τους παρόντες όρους χρήσης.
                Αν δεν συμφωνείτε, παρακαλούμε μην χρησιμοποιείτε την πλατφόρμα.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">2. Λογαριασμός Χρήστη</h2>
              <p>
                Είστε υπεύθυνοι για τη διατήρηση της ασφάλειας του λογαριασμού σας. Δεν πρέπει
                να μοιράζεστε τα στοιχεία πρόσβασης με τρίτους.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">3. Χρήση Υπηρεσιών</h2>
              <p>
                Η πλατφόρμα παρέχεται "ως έχει". Δεν εγγυόμαστε αδιάκοπη λειτουργία, αν και
                καταβάλλουμε κάθε προσπάθεια για σταθερή διαθεσιμότητα.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">4. Πνευματική Ιδιοκτησία</h2>
              <p>
                Το περιεχόμενο του ιστότοπου, συμπεριλαμβανομένων κειμένων, γραφικών και
                λογοτύπων, αποτελεί ιδιοκτησία της ePetGroomers.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">5. Επικοινωνία</h2>
              <p>
                Για ερωτήσεις σχετικά με τους όρους χρήσης:{" "}
                <a href="mailto:epetgroomers@gmail.com" className="text-[#0F766E] hover:underline">
                  epetgroomers@gmail.com
                </a>
              </p>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
