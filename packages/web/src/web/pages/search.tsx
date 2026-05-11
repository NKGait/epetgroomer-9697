import { useLocation, useSearch } from "wouter";
import { useState, useEffect } from "react";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Scissors, Search, MapPin, Star, ChevronRight, ArrowLeft } from "lucide-react";

interface Groomer {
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

export default function SearchPage() {
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const initialCity = params.get("city") || "";

  const [city, setCity] = useState(initialCity);
  const [groomers, setGroomers] = useState<Groomer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = initialCity
      ? `Pet Groomers σε ${initialCity} | ePetGroomers`
      : "Αναζήτηση Pet Groomers | ePetGroomers";
  }, [initialCity]);

  const fetchGroomers = (q: string) => {
    setLoading(true);
    const url = q ? `/api/public/groomers?city=${encodeURIComponent(q)}` : "/api/public/groomers";
    fetch(url)
      .then((r) => r.json())
      .then((d) => setGroomers(d.groomers || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchGroomers(initialCity);
  }, [initialCity]);

  const handleSearch = () => {
    const q = city.trim();
    navigate(q ? `/search?city=${encodeURIComponent(q)}` : "/search", { replace: true });
    fetchGroomers(q);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <PublicNav />

      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-4 py-8">
          {/* Back + Search */}
          <div className="flex items-center gap-2 mb-6">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="shrink-0">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="relative flex-1 max-w-md">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]/50" />
              <Input
                placeholder="Αναζήτηση πόλης..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-9 py-5 border-black/10 bg-white"
              />
            </div>
            <Button onClick={handleSearch} className="bg-[#0F766E] hover:bg-[#115E59] text-white px-4 py-5">
              <Search className="w-4 h-4" />
            </Button>
          </div>

          <h1 className="text-xl font-bold tracking-tight mb-1 text-[#111111]">
            {initialCity ? `Pet Groomers σε ${initialCity}` : "Όλοι οι Pet Groomers"}
          </h1>
          <p className="text-sm text-[#6B7280] mb-6">
            {loading ? "Αναζήτηση..." : `${groomers.length} groomer${groomers.length !== 1 ? "s" : ""}`}
          </p>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white border border-black/10 rounded-lg p-5 animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-black/5" />
                    <div className="flex-1">
                      <div className="h-4 bg-black/5 rounded w-1/3 mb-2" />
                      <div className="h-3 bg-black/5 rounded w-1/4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : groomers.length > 0 ? (
            <div className="space-y-4">
              {groomers.map((g) => (
                <a
                  key={g.id}
                  href={`/groomer/${g.slug}`}
                  className="flex items-center gap-4 bg-white border border-black/10 rounded-lg p-4 hover:border-[#0F766E]/30 hover:shadow-sm transition-all duration-200 group"
                >
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-lg bg-[#0F766E]/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {g.photoUrls?.[0] ? (
                      <img src={g.photoUrls[0]} alt="" className="w-16 h-16 object-cover" />
                    ) : g.logoUrl ? (
                      <img src={g.logoUrl} alt="" className="w-16 h-16 object-cover" />
                    ) : (
                      <Scissors className="w-6 h-6 text-[#0F766E]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm group-hover:text-[#0F766E] transition-colors duration-200 truncate">
                        {g.businessName}
                      </h3>
                      {!g.claimed && (
                        <span className="shrink-0 text-[10px] font-medium text-black/40 border border-black/15 rounded-full px-1.5 py-0.5">
                          Αδιεκδίκητο
                        </span>
                      )}
                    </div>
                    {g.city && (
                      <p className="text-xs text-[#6B7280] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> {g.city}
                      </p>
                    )}
                    {g.description && (
                      <p className="text-xs text-[#6B7280] mt-1 line-clamp-1">{g.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-[#6B7280]">
                      {(g.googleRating || g.avgRating) ? (
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {(g.googleRating || g.avgRating)!.toFixed(1)}
                          {g.googleReviewsCount ? <span>({g.googleReviewsCount} κριτικές)</span> : g.reviewCount > 0 ? <span>({g.reviewCount})</span> : null}
                        </span>
                      ) : null}
                      {g.claimed && <span>{g.serviceCount} υπηρεσίες</span>}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-black/20 group-hover:text-[#0F766E] transition-colors duration-200" />
                </a>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white border border-dashed border-black/10 rounded-lg">
              <Search className="w-8 h-8 text-black/20 mx-auto mb-3" />
              <p className="text-sm text-[#6B7280] mb-1">
                Δεν βρέθηκαν groomers{initialCity ? ` σε "${initialCity}"` : ""}
              </p>
              <p className="text-xs text-[#6B7280]/70">
                Δοκιμάστε διαφορετική πόλη ή{" "}
                <a href="/search" className="text-[#0F766E] hover:underline">
                  δείτε όλους
                </a>
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
