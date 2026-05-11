import { useEffect } from "react";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";

export default function CookiesPage() {
  useEffect(() => {
    document.title = "Πολιτική Cookies | ePetGroomers";
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <PublicNav />
      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-4 pt-12 pb-16">
          <h1 className="text-3xl font-bold tracking-tight text-[#111111] mb-6">Πολιτική Cookies</h1>
          <div className="bg-white border border-black/10 rounded-lg p-6 lg:p-8 space-y-5 text-sm text-[#6B7280] leading-relaxed">
            <p>Τελευταία ενημέρωση: Απρίλιος 2026</p>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">Τι είναι τα Cookies</h2>
              <p>
                Τα cookies είναι μικρά αρχεία κειμένου που αποθηκεύονται στη συσκευή σας όταν
                επισκέπτεστε τον ιστότοπό μας. Μας βοηθούν να κατανοήσουμε πώς χρησιμοποιείτε
                την πλατφόρμα μας και να βελτιώσουμε την εμπειρία σας.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">Τύποι Cookies</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Απαραίτητα:</strong> Αναγκαία για τη λειτουργία του ιστότοπου (σύνδεση, ασφάλεια).</li>
                <li><strong>Λειτουργικότητας:</strong> Αποθηκεύουν τις προτιμήσεις σας (π.χ. γλώσσα).</li>
                <li><strong>Αναλυτικά:</strong> Μας βοηθούν να κατανοήσουμε πώς χρησιμοποιείται ο ιστότοπος.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">Διαχείριση Cookies</h2>
              <p>
                Μπορείτε να διαχειριστείτε ή να απενεργοποιήσετε τα cookies μέσω των ρυθμίσεων
                του προγράμματος περιήγησης. Σημειώστε ότι η απενεργοποίηση ορισμένων cookies
                μπορεί να επηρεάσει τη λειτουργικότητα του ιστότοπου.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">Επικοινωνία</h2>
              <p>
                Για ερωτήσεις σχετικά με την πολιτική cookies, επικοινωνήστε μαζί μας στο{" "}
                <a href="mailto:epetgroomers@gmail.com" className="text-[#0F766E] hover:underline">
                  epetgroomers@gmail.com
                </a>.
              </p>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
