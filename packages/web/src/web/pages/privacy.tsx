import { useEffect } from "react";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";

export default function PrivacyPage() {
  useEffect(() => {
    document.title = "Πολιτική Απορρήτου | ePetGroomers";
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <PublicNav />
      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-4 pt-12 pb-16">
          <h1 className="text-3xl font-bold tracking-tight text-[#111111] mb-6">Πολιτική Απορρήτου</h1>
          <div className="bg-white border border-black/10 rounded-lg p-6 lg:p-8 space-y-5 text-sm text-[#6B7280] leading-relaxed">
            <p>Τελευταία ενημέρωση: Απρίλιος 2026</p>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">Ποια Δεδομένα Συλλέγουμε</h2>
              <p>
                Συλλέγουμε πληροφορίες που μας παρέχετε κατά την εγγραφή σας, όπως όνομα, email
                και στοιχεία επιχείρησης (για groomers). Κατά τη χρήση της πλατφόρμας, συλλέγουμε
                επίσης δεδομένα κρατήσεων και πληρωμών.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">Πώς Χρησιμοποιούμε τα Δεδομένα</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Παροχή και βελτίωση των υπηρεσιών μας</li>
                <li>Διαχείριση κρατήσεων και πληρωμών</li>
                <li>Επικοινωνία σχετικά με τον λογαριασμό σας</li>
                <li>Ανάλυση χρήσης για βελτίωση της πλατφόρμας</li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">Προστασία Δεδομένων</h2>
              <p>
                Χρησιμοποιούμε κρυπτογράφηση και ασφαλείς διακομιστές για την προστασία των
                δεδομένων σας. Δεν πουλάμε ούτε μοιραζόμαστε τα προσωπικά σας δεδομένα
                με τρίτους χωρίς τη συγκατάθεσή σας.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">Τα Δικαιώματά σας (GDPR)</h2>
              <p>
                Έχετε δικαίωμα πρόσβασης, διόρθωσης και διαγραφής των δεδομένων σας. Για
                οποιοδήποτε αίτημα, επικοινωνήστε στο{" "}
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
