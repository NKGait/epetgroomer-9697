import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Scissors, Search, MapPin, Clock, Shield, Star, ChevronRight } from "lucide-react";

interface GroomerCard {
  id: string;
  businessName: string;
  slug: string;
  city: string | null;
  description: string | null;
  logoUrl: string | null;
  photoUrls: string[];
  googleRating: number | null;
  googleReviewsCount: number | null;
  claimed: boolean;
  avgRating: number | null;
  reviewCount: number;
  serviceCount: number;
}

export default function HomePage() {
  const [, navigate] = useLocation();
  const [city, setCity] = useState("");
  const [featured, setFeatured] = useState<GroomerCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Κλείσε Ραντεβού για Καλλωπισμό Σκύλου | ePetGroomers";
  }, []);

  useEffect(() => {
    fetch("/api/public/groomers?limit=500")
      .then((r) => r.json())
      .then((d) => {
        const all: GroomerCard[] = d.groomers || [];
        // Pick 5 random groomers
        const shuffled = all.sort(() => Math.random() - 0.5).slice(0, 5);
        console.log("✅ Fetched groomers:", all.length, "| Showing 5 random:", shuffled.map(g => g.businessName));
        setFeatured(shuffled);
      })
      .catch((err) => {
        console.error("❌ Failed to fetch groomers:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = () => {
    const q = city.trim();
    navigate(q ? `/search?city=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <PublicNav />

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-4 pt-16 pb-14 lg:pt-24 lg:pb-20">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] mb-5 text-[#111111]">
              Βρες & Κλείσε Ραντεβού
              <br />
              με τους Καλύτερους{" "}
              <span className="text-[#0F766E]">Pet Groomers</span>
            </h1>
            <p className="text-base lg:text-lg text-[#6B7280] leading-relaxed mb-8 max-w-lg mx-auto">
              Ανακάλυψε αξιόπιστους groomers κοντά σου, σύγκρινε υπηρεσίες και κλείσε ραντεβού
              online. Το κατοικίδιό σου αξίζει την καλύτερη φροντίδα.
            </p>
            <div className="flex gap-2 max-w-md mx-auto">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]/50" />
                <Input
                  placeholder="Πληκτρολογήστε την πόλη σας"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="pl-9 py-5 border-black/10 bg-white"
                />
              </div>
              <Button onClick={handleSearch} className="bg-[#0F766E] hover:bg-[#115E59] text-white px-5 py-5">
                <Search className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </section>

        {/* Value Props */}
        <section className="border-t border-black/5 bg-white">
          <div className="max-w-5xl mx-auto px-4 py-12 lg:py-16">
            <div className="grid sm:grid-cols-3 gap-8">
              {[
                { icon: Clock, title: "Άμεση Κράτηση", desc: "Διάλεξε ώρα, κλείσε online — χωρίς τηλεφωνήματα. Επιβεβαίωση σε δευτερόλεπτα." },
                { icon: Star, title: "Αληθινές Κριτικές", desc: "Πραγματικές αξιολογήσεις από πραγματικά ραντεβού. Ξέρεις ακριβώς τι να περιμένεις." },
                { icon: Shield, title: "Χωρίς Άγχος", desc: "Έμπιστοι επαγγελματίες που αγαπούν τα ζώα. Το κατοικίδιό σου είναι σε ασφαλή χέρια." },
              ].map((v, i) => (
                <div key={i} className="text-center">
                  <div className="w-11 h-11 rounded-full bg-[#0F766E]/10 flex items-center justify-center mx-auto mb-3">
                    <v.icon className="w-5 h-5 text-[#0F766E]" />
                  </div>
                  <h3 className="font-semibold text-sm mb-1 text-[#111111]">{v.title}</h3>
                  <p className="text-xs text-[#6B7280] leading-relaxed">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Groomers */}
        <section className="max-w-5xl mx-auto px-4 py-14 lg:py-20">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-1 text-[#111111]">Προτεινόμενοι Groomers</h2>
              <p className="text-sm text-[#6B7280]">Κορυφαίοι επαγγελματίες σε όλη την Ελλάδα</p>
            </div>
            <Button variant="outline" onClick={() => navigate("/search")} className="border-black/10 text-sm hidden sm:flex">
              Δες Όλους <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="bg-white border border-black/10 rounded-lg p-5 animate-pulse">
                  <div className="w-12 h-12 rounded-full bg-black/5 mb-3" />
                  <div className="h-4 bg-black/5 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-black/5 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
              {featured.map((g) => (
                <a
                  key={g.id}
                  href={`/groomer/${g.slug}`}
                  className="bg-white border border-black/10 rounded-lg overflow-hidden hover:border-[#0F766E]/30 hover:shadow-sm transition-all duration-200 group"
                >
                  {/* Card image */}
                  <div className="h-32 bg-[#0F766E]/5 flex items-center justify-center overflow-hidden relative">
                    {g.photoUrls?.[0] ? (
                      <img src={g.photoUrls[0]} alt={g.businessName} className="w-full h-full object-cover" />
                    ) : g.logoUrl ? (
                      <img src={g.logoUrl} alt={g.businessName} className="w-full h-full object-cover" />
                    ) : (
                      <Scissors className="w-8 h-8 text-[#0F766E]/40" />
                    )}
                    {!g.claimed && (
                      <span className="absolute top-2 right-2 bg-black/40 text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
                        Αδιεκδίκητο
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-sm truncate group-hover:text-[#0F766E] transition-colors duration-200">
                        {g.businessName}
                      </h3>
                    </div>
                    {g.city && (
                      <p className="text-xs text-[#6B7280] flex items-center gap-1 mb-2">
                        <MapPin className="w-3 h-3" /> {g.city}
                      </p>
                    )}
                    {g.description && (
                      <p className="text-xs text-[#6B7280] leading-relaxed mb-2 line-clamp-2">{g.description}</p>
                    )}
                    <div className="flex items-center gap-3 text-xs text-[#6B7280]">
                      {(g.googleRating || g.avgRating) ? (
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {(g.googleRating || g.avgRating)!.toFixed(1)}
                          {g.googleReviewsCount ? <span className="text-[#6B7280]/70">({g.googleReviewsCount} κριτικές)</span> : g.reviewCount > 0 ? <span>({g.reviewCount})</span> : null}
                        </span>
                      ) : null}
                      {g.claimed && <span>{g.serviceCount} υπηρεσίες</span>}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white border border-dashed border-black/10 rounded-lg">
              <Scissors className="w-8 h-8 text-black/20 mx-auto mb-3" />
              <p className="text-sm text-[#6B7280] mb-1">Δεν υπάρχουν groomers ακόμα</p>
              <p className="text-xs text-[#6B7280]/70">
                Ελέγξτε ξανά σύντομα ή{" "}
                <a href="/business" className="text-[#0F766E] hover:underline">
                  εγγράψτε την επιχείρησή σας
                </a>
              </p>
            </div>
          )}

          <div className="sm:hidden mt-6 text-center">
            <Button variant="outline" onClick={() => navigate("/search")} className="border-black/10 text-sm">
              Δες Όλους <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </section>

        {/* For Business CTA */}
        <section className="border-t border-black/5 bg-white py-14 lg:py-20">
          <div className="max-w-5xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold tracking-tight mb-3 text-[#111111]">Είσαι pet groomer;</h2>
            <p className="text-sm text-[#6B7280] mb-6 max-w-md mx-auto">
              Κατέγραψε δωρεάν την επιχείρησή σου, διαχειρίσου κρατήσεις και ανέπτυξε το πελατολόγιό σου
              με τα επαγγελματικά μας εργαλεία.
            </p>
            <Button onClick={() => navigate("/business")} className="bg-[#0F766E] hover:bg-[#115E59] text-white px-8 py-5">
              Εγγραφή Επιχείρησης <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
