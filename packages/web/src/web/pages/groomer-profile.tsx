import { useParams, useLocation } from "wouter";
import { useState, useEffect } from "react";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Scissors, MapPin, Star, Clock, ArrowLeft, ChevronRight, ExternalLink, Globe } from "lucide-react";

interface Service {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  price: number;
  petSizeCategory: string;
}

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

interface GroomerProfile {
  id: string;
  businessName: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  address: string | null;
  city: string | null;
  photoUrls: string[];
  workingHours: string | null;
  googleRating: number | null;
  googleReviewsCount: number | null;
  googlePlaceId: string | null;
  website: string | null;
  claimed: boolean;
  services: Service[];
  reviews: Review[];
  avgRating: number | null;
  reviewCount: number;
}

export default function GroomerProfilePage() {
  const params = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const [groomer, setGroomer] = useState<GroomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/public/groomers/${params.slug}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => {
        setGroomer(d.groomer);
        document.title = `${d.groomer.businessName} | ePetGroomers`;
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 rounded-full bg-black/5 mx-auto mb-3" />
          <div className="h-4 bg-black/5 rounded w-40 mx-auto" />
        </div>
      </div>
    );
  }

  if (error || !groomer) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
        <PublicNav />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Scissors className="w-8 h-8 text-black/20 mx-auto mb-3" />
            <p className="text-sm text-[#6B7280] mb-4">Ο groomer δεν βρέθηκε</p>
            <Button variant="outline" onClick={() => navigate("/search")}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Πίσω στην αναζήτηση
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const displayRating = groomer.googleRating || groomer.avgRating;
  const displayReviewCount = groomer.googleReviewsCount || groomer.reviewCount;

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <PublicNav />

      <main className="flex-1">
        <div className="max-w-3xl mx-auto px-4 py-8">
          {/* Back button */}
          <Button variant="ghost" size="sm" onClick={() => navigate("/search")} className="mb-6 text-[#6B7280]">
            <ArrowLeft className="w-3 h-3 mr-1" /> Πίσω
          </Button>

          {/* Claim banner — unclaimed */}
          {!groomer.claimed && (
            <a
              href="/business"
              className="flex items-center justify-between gap-3 rounded-xl px-5 py-4 mb-6 text-white"
              style={{ backgroundColor: "#FF65C5" }}
            >
              <span className="text-sm font-medium">
                Είστε ο ιδιοκτήτης; Διεκδικήστε το προφίλ σας δωρεάν
              </span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </a>
          )}

          {/* Photo gallery */}
          {groomer.photoUrls && groomer.photoUrls.length > 0 && (
            <div className="flex gap-2 mb-6 overflow-x-auto rounded-xl">
              {groomer.photoUrls.slice(0, 3).map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`${groomer.businessName} photo ${i + 1}`}
                  className={`rounded-xl object-cover shrink-0 ${
                    groomer.photoUrls.length === 1
                      ? "w-full h-52"
                      : groomer.photoUrls.length === 2
                      ? "w-1/2 h-44"
                      : i === 0
                      ? "w-2/3 h-48"
                      : "w-1/3 h-48"
                  }`}
                />
              ))}
            </div>
          )}

          {/* Profile Header */}
          <div className="flex items-start gap-4 mb-6">
            {!groomer.photoUrls?.length && (
              <div className="w-16 h-16 rounded-full bg-[#0F766E]/10 flex items-center justify-center flex-shrink-0">
                {groomer.logoUrl ? (
                  <img src={groomer.logoUrl} alt="" className="w-16 h-16 rounded-full object-cover" />
                ) : (
                  <Scissors className="w-7 h-7 text-[#0F766E]" />
                )}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h1 className="text-2xl font-bold tracking-tight text-[#111111]">{groomer.businessName}</h1>
                {!groomer.claimed && (
                  <span className="text-xs font-medium text-black/40 border border-black/15 rounded-full px-2 py-0.5">
                    Αδιεκδίκητο
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B7280]">
                {groomer.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {groomer.city}
                  </span>
                )}
                {!groomer.city && groomer.address && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {groomer.address}
                  </span>
                )}
                {displayRating && (
                  <span className="flex items-center gap-1 font-medium text-sm text-[#111111]">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {displayRating.toFixed(1)}
                    <span className="font-normal text-xs text-[#6B7280]">
                      ({displayReviewCount} {displayReviewCount === 1 ? "κριτική" : "κριτικές"})
                    </span>
                  </span>
                )}
              </div>

              {groomer.description && (
                <p className="text-sm text-[#6B7280] leading-relaxed mt-3">{groomer.description}</p>
              )}

              {/* Links for unclaimed */}
              {!groomer.claimed && (
                <div className="flex flex-wrap gap-3 mt-3">
                  {groomer.googlePlaceId && (
                    <a
                      href={`https://www.google.com/maps/place/?q=place_id:${groomer.googlePlaceId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-[#0F766E] hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" /> Δείτε στο Google Maps
                    </a>
                  )}
                  {groomer.website && (
                    <a
                      href={groomer.website.startsWith("http") ? groomer.website : `https://${groomer.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-[#0F766E] hover:underline"
                    >
                      <Globe className="w-3 h-3" /> Ιστοσελίδα
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Services — only for claimed */}
          {groomer.claimed && (
            <section className="mb-10">
              <h2 className="text-lg font-bold tracking-tight mb-4 text-[#111111]">Υπηρεσίες</h2>
              {groomer.services.length > 0 ? (
                <div className="space-y-3">
                  {groomer.services.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between bg-white border border-black/10 rounded-lg p-4 hover:border-[#0F766E]/30 transition-all duration-200"
                    >
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm text-[#111111]">{s.name}</h3>
                        <div className="flex items-center gap-3 mt-1 text-xs text-[#6B7280]">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {s.durationMinutes} λεπτά
                          </span>
                          <span className="capitalize">{s.petSizeCategory}</span>
                        </div>
                        {s.description && (
                          <p className="text-xs text-[#6B7280] mt-1 line-clamp-1">{s.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 ml-4">
                        <span className="text-sm font-bold text-[#111111]">€{(s.price / 100).toFixed(2)}</span>
                        <Button
                          size="sm"
                          onClick={() => navigate(`/book/${groomer.slug}?service=${s.id}`)}
                          className="bg-[#0F766E] hover:bg-[#115E59] text-white text-xs"
                        >
                          Κράτηση <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#6B7280]">Δεν υπάρχουν υπηρεσίες ακόμα.</p>
              )}
            </section>
          )}

          {/* Working Hours */}
          {groomer.workingHours &&
            (() => {
              try {
                const hours = JSON.parse(groomer.workingHours);
                const days = [
                  { key: "Monday", label: "Δευτέρα" },
                  { key: "Tuesday", label: "Τρίτη" },
                  { key: "Wednesday", label: "Τετάρτη" },
                  { key: "Thursday", label: "Πέμπτη" },
                  { key: "Friday", label: "Παρασκευή" },
                  { key: "Saturday", label: "Σάββατο" },
                  { key: "Sunday", label: "Κυριακή" },
                ];
                return (
                  <section className="mb-10">
                    <h2 className="text-lg font-bold tracking-tight mb-4 text-[#111111]">Ωράριο</h2>
                    <div className="bg-white border border-black/10 rounded-lg divide-y divide-black/5">
                      {days.map(({ key, label }) => {
                        const d = hours[key.toLowerCase()] || hours[key];
                        return (
                          <div key={key} className="flex items-center justify-between px-4 py-2.5 text-xs">
                            <span className="font-medium text-[#111111]">{label}</span>
                            <span className="text-[#6B7280]">
                              {d && d.enabled !== false && d.start && d.end
                                ? `${d.start} - ${d.end}`
                                : "Κλειστά"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              } catch {
                return null;
              }
            })()}

          {/* Reviews — only for claimed */}
          {groomer.claimed && (
            <section className="mb-10">
              <h2 className="text-lg font-bold tracking-tight mb-4 text-[#111111]">
                Κριτικές {groomer.reviewCount > 0 && `(${groomer.reviewCount})`}
              </h2>
              {groomer.reviews.length > 0 ? (
                <div className="space-y-3">
                  {groomer.reviews.map((r) => (
                    <div key={r.id} className="bg-white border border-black/10 rounded-lg p-4">
                      <div className="flex items-center gap-1 mb-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < r.rating ? "fill-[#0F766E] text-[#0F766E]" : "text-black/10"
                            }`}
                          />
                        ))}
                      </div>
                      {r.comment && <p className="text-xs text-[#6B7280] leading-relaxed">{r.comment}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#6B7280]">Δεν υπάρχουν κριτικές ακόμα.</p>
              )}
            </section>
          )}

          {/* Unclaimed — bottom claim CTA */}
          {!groomer.claimed && (
            <div
              className="rounded-xl px-5 py-4 text-white text-sm flex items-center justify-between gap-3 mb-6"
              style={{ backgroundColor: "#FF65C5" }}
            >
              <div>
                <p className="font-semibold">Διεκδικήστε αυτό το προφίλ</p>
                <p className="text-white/80 text-xs mt-0.5">
                  Προσθέστε τις υπηρεσίες σας, δεχτείτε κρατήσεις online και αναπτύξτε την επιχείρησή σας.
                </p>
              </div>
              <a
                href="/business"
                className="shrink-0 bg-white text-[#FF65C5] font-semibold text-xs px-4 py-2 rounded-lg hover:bg-white/90 transition-colors"
              >
                Δωρεάν
              </a>
            </div>
          )}

          {/* Bottom CTA — claimed only */}
          {groomer.claimed && groomer.services.length > 0 && (
            <div className="sticky bottom-4 bg-white border border-black/10 rounded-lg p-4 shadow-lg flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm text-[#111111]">{groomer.businessName}</p>
                <p className="text-xs text-[#6B7280]">{groomer.services.length} υπηρεσίες διαθέσιμες</p>
              </div>
              <Button
                onClick={() => navigate(`/book/${groomer.slug}`)}
                className="bg-[#0F766E] hover:bg-[#115E59] text-white"
              >
                Κράτηση Τώρα
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
