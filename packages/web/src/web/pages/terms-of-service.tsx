import { useEffect } from "react";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";

export default function TermsOfServicePage() {
  useEffect(() => {
    document.title = "Όροι Υπηρεσίας | ePetGroomers";
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <PublicNav />
      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-4 pt-12 pb-16">
          <h1 className="text-3xl font-bold tracking-tight text-[#111111] mb-6">Όροι Υπηρεσίας</h1>
          <div className="bg-white border border-black/10 rounded-lg p-6 lg:p-8 space-y-5 text-sm text-[#6B7280] leading-relaxed">
            <p>Τελευταία ενημέρωση: Απρίλιος 2026</p>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">1. Περιγραφή Υπηρεσίας</h2>
              <p>
                Η πλατφόρμα ePetGroomers παρέχει υπηρεσίες διαχείρισης κρατήσεων (B2B) για
                επαγγελματίες pet groomers και υπηρεσίες αναζήτησης/κράτησης (B2C) για
                ιδιοκτήτες κατοικιδίων στην Ελλάδα.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">2. Πλάνα Συνδρομής (B2B)</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Free:</strong> Έως 15 κρατήσεις/μήνα, βασικά εργαλεία διαχείρισης.</li>
                <li><strong>Pro (€20/μήνα):</strong> Απεριόριστες κρατήσεις, marketplace listing, προτεραιότητα υποστήριξης.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">3. Κρατήσεις & Ακυρώσεις</h2>
              <p>
                Οι κρατήσεις γίνονται μέσω της πλατφόρμας. Η πολιτική ακυρώσεων εξαρτάται
                από κάθε groomer. Η ePetGroomers δεν ευθύνεται για ακυρώσεις ή αλλαγές
                που γίνονται μεταξύ groomer και πελάτη.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">4. Πληρωμές</h2>
              <p>
                Οι πληρωμές διεκπεραιώνονται μέσω ασφαλών παρόχων (Stripe). Η ePetGroomers
                δεν αποθηκεύει στοιχεία πιστωτικών/χρεωστικών καρτών.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">5. Περιορισμός Ευθύνης</h2>
              <p>
                Η ePetGroomers λειτουργεί ως πλατφόρμα σύνδεσης. Δεν ευθυνόμαστε για την
                ποιότητα των υπηρεσιών που παρέχονται από τους groomers.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#111111] mb-2">6. Επικοινωνία</h2>
              <p>
                Για ερωτήσεις:{" "}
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
