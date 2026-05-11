import { useEffect } from "react";
import { useLocation } from "wouter";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";
import { Calendar, ArrowRight } from "lucide-react";

const ARTICLE = {
  title: "Πώς να Επιλέξετε τον Σωστό Groomer για το Κατοικίδιό σας",
  excerpt:
    "Η επιλογή του κατάλληλου groomer είναι κρίσιμη για την υγεία και την ευημερία του κατοικιδίου σας. Μάθετε τα 5 βασικά κριτήρια που πρέπει να ελέγξετε πριν κλείσετε ραντεβού.",
  date: "2026-04-10",
  readTime: "5 λεπτά",
  slug: "pos-na-epilexete-ton-sosto-groomer",
  body: `
    <h2>1. Πιστοποιήσεις & Εκπαίδευση</h2>
    <p>Ένας αξιόπιστος groomer θα πρέπει να έχει ολοκληρώσει εκπαίδευση στον καλλωπισμό κατοικιδίων. Ρωτήστε για πιστοποιήσεις και εμπειρία με διαφορετικές ράτσες.</p>
    
    <h2>2. Καθαριότητα Χώρου</h2>
    <p>Επισκεφθείτε τον χώρο πριν κλείσετε ραντεβού. Ο χώρος πρέπει να είναι καθαρός, καλά αεριζόμενος και εξοπλισμένος με κατάλληλα εργαλεία.</p>
    
    <h2>3. Κριτικές & Συστάσεις</h2>
    <p>Διαβάστε κριτικές από άλλους ιδιοκτήτες κατοικιδίων. Στο ePetGroomers, κάθε κριτική αντιστοιχεί σε πραγματικό ραντεβού — καμία ψεύτικη αξιολόγηση.</p>
    
    <h2>4. Τιμολόγηση & Διαφάνεια</h2>
    <p>Ο groomer πρέπει να αναρτά ξεκάθαρες τιμές ανά υπηρεσία και μέγεθος κατοικιδίου. Αποφύγετε κρυφές χρεώσεις.</p>
    
    <h2>5. Συμπεριφορά προς τα Ζώα</h2>
    <p>Παρατηρήστε πώς αντιμετωπίζει τα ζώα. Ο σωστός groomer χειρίζεται κάθε κατοικίδιο με υπομονή και σεβασμό.</p>
    
    <h2>Κλείστε Ραντεβού Online</h2>
    <p>Με το ePetGroomers, μπορείτε να βρείτε πιστοποιημένους groomers κοντά σας, να συγκρίνετε υπηρεσίες και τιμές, και να κλείσετε ραντεβού online σε λίγα δευτερόλεπτα.</p>
  `,
};

function ArticleJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: ARTICLE.title,
    description: ARTICLE.excerpt,
    datePublished: ARTICLE.date,
    author: {
      "@type": "Organization",
      name: "ePetGroomers",
      url: "https://epetgroomers.gr",
    },
    publisher: {
      "@type": "Organization",
      name: "ePetGroomers",
      url: "https://epetgroomers.gr",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://epetgroomers.gr/blog`,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export default function BlogPage() {
  const [, navigate] = useLocation();

  useEffect(() => {
    document.title = "Blog | ePetGroomers";
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <ArticleJsonLd />
      <PublicNav />
      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-3xl mx-auto px-4 pt-12 pb-8">
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#111111] mb-2">Blog</h1>
          <p className="text-sm text-[#6B7280]">
            Συμβουλές, νέα και οδηγοί για τον καλλωπισμό κατοικιδίων
          </p>
        </section>

        {/* Article Card */}
        <section className="max-w-3xl mx-auto px-4 pb-16">
          <article
            onClick={() => navigate("/blog")}
            className="bg-white border border-black/10 rounded-lg p-6 lg:p-8 hover:border-[#0F766E]/30 hover:shadow-sm transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center gap-3 text-xs text-[#6B7280] mb-4">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(ARTICLE.date).toLocaleDateString("el-GR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <span>·</span>
              <span>{ARTICLE.readTime}</span>
            </div>
            <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-[#111111] mb-3 group-hover:text-[#0F766E] transition-colors duration-200">
              {ARTICLE.title}
            </h2>
            <p className="text-sm text-[#6B7280] leading-relaxed mb-4">{ARTICLE.excerpt}</p>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-[#0F766E]">
              Διαβάστε περισσότερα <ArrowRight className="w-4 h-4" />
            </span>
          </article>

          {/* Article Body (inline for SEO) */}
          <article className="bg-white border border-black/10 rounded-lg p-6 lg:p-8 mt-6">
            <h1 className="text-2xl font-bold tracking-tight text-[#111111] mb-6">{ARTICLE.title}</h1>
            <div
              className="prose prose-sm max-w-none text-[#111111] [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-2 [&_p]:text-sm [&_p]:text-[#6B7280] [&_p]:leading-relaxed [&_p]:mb-4"
              dangerouslySetInnerHTML={{ __html: ARTICLE.body }}
            />
          </article>
        </section>
      </main>
      <Footer />
    </div>
  );
}
