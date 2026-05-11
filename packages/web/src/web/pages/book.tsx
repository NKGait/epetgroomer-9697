import { useParams, useLocation, useSearch } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Scissors, ArrowLeft, Clock, Check, ChevronLeft, ChevronRight, Calendar } from "lucide-react";

interface Service {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  bufferTimeMinutes: number;
  price: number;
  petSizeCategory: string;
}

interface GroomerBasic {
  id: string;
  businessName: string;
  slug: string;
  workingHours: string | null;
}

interface TimeSlot {
  time: string; // HH:mm
  available: boolean;
}

export default function BookingPage() {
  const params = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const sp = new URLSearchParams(searchString);
  const preselectedService = sp.get("service");

  const [step, setStep] = useState(1);
  const [groomer, setGroomer] = useState<GroomerBasic | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  // Selections
  const [selectedServiceId, setSelectedServiceId] = useState<string>(preselectedService || "");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Guest info
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [petName, setPetName] = useState("");
  const [petBreed, setPetBreed] = useState("");
  const [petSize, setPetSize] = useState<"small" | "medium" | "large">("medium");

  // Submission
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState<string>("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/public/groomers/${params.slug}`)
      .then((r) => r.json())
      .then((d) => {
        setGroomer({ id: d.groomer.id, businessName: d.groomer.businessName, slug: d.groomer.slug, workingHours: d.groomer.workingHours });
        setServices(d.groomer.services || []);
        if (preselectedService && d.groomer.services?.some((s: Service) => s.id === preselectedService)) {
          setSelectedServiceId(preselectedService);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.slug]);

  // Set default date to tomorrow
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow.toISOString().split("T")[0]);
  }, []);

  // Fetch availability when date changes
  useEffect(() => {
    if (!groomer || !selectedDate || !selectedServiceId) return;
    setSlotsLoading(true);
    setSelectedTime("");
    fetch(`/api/public/groomers/${params.slug}/availability?date=${selectedDate}&serviceId=${selectedServiceId}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [selectedDate, selectedServiceId, groomer]);

  const selectedService = services.find((s) => s.id === selectedServiceId);

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/public/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groomerSlug: params.slug,
          serviceId: selectedServiceId,
          date: selectedDate,
          time: selectedTime,
          ownerName,
          ownerPhone,
          ownerEmail: ownerEmail || undefined,
          petName,
          petBreed: petBreed || undefined,
          petSize,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      setBookingRef(data.bookingId);
      setStep(4);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center">
        <div className="animate-pulse text-sm text-black/40">Loading...</div>
      </div>
    );
  }

  if (!groomer) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center">
        <div className="text-center">
          <p className="text-sm text-black/50 mb-4">Groomer not found</p>
          <Button variant="outline" onClick={() => navigate("/search")}>Back to search</Button>
        </div>
      </div>
    );
  }

  // Confirmation step
  if (step === 4) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-[#0F766E]/10 flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-[#0F766E]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight mb-2">Booking Confirmed!</h1>
          <p className="text-sm text-black/60 mb-6">
            Your appointment with <strong>{groomer.businessName}</strong> has been booked.
          </p>
          <div className="bg-black/[0.02] border border-black/10 rounded-lg p-4 mb-6 text-left">
            <div className="grid grid-cols-2 gap-y-2 text-xs">
              <span className="text-black/40">Service</span>
              <span className="font-medium">{selectedService?.name}</span>
              <span className="text-black/40">Date</span>
              <span className="font-medium">{new Date(selectedDate + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span>
              <span className="text-black/40">Time</span>
              <span className="font-medium">{selectedTime}</span>
              <span className="text-black/40">Pet</span>
              <span className="font-medium">{petName}</span>
              <span className="text-black/40">Reference</span>
              <span className="font-mono text-[10px] text-[#0F766E]">{bookingRef.slice(0, 8).toUpperCase()}</span>
            </div>
          </div>
          <Button onClick={() => navigate("/")} className="bg-[#0F766E] hover:bg-[#115E59] text-white w-full">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-black/5">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => step > 1 ? setStep(step - 1) : navigate(`/groomer/${groomer.slug}`)}>
            <ArrowLeft className="w-4 h-4 mr-1" /> {step > 1 ? "Back" : groomer.businessName}
          </Button>
          <span className="text-xs text-black/40">Step {step} of 3</span>
        </div>
      </nav>

      {/* Progress */}
      <div className="max-w-xl mx-auto px-4 pt-4">
        <div className="flex gap-1 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full ${s <= step ? "bg-[#0F766E]" : "bg-black/10"}`} />
          ))}
        </div>
      </div>

      <div className="max-w-xl mx-auto px-4 pb-8">
        {/* Step 1: Select Service */}
        {step === 1 && (
          <div>
            <h2 className="text-xl font-bold tracking-tight mb-1">Choose a service</h2>
            <p className="text-sm text-black/40 mb-6">Select the grooming service you need</p>
            <div className="space-y-3">
              {services.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedServiceId(s.id)}
                  className={`w-full text-left border rounded-lg p-4 transition-all ${
                    selectedServiceId === s.id
                      ? "border-[#0F766E] bg-[#0F766E]/5"
                      : "border-black/10 hover:border-black/20"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-sm">{s.name}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-black/40">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {s.durationMinutes} min</span>
                        <span className="capitalize">{s.petSizeCategory}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">€{(s.price / 100).toFixed(2)}</span>
                      {selectedServiceId === s.id && (
                        <div className="w-5 h-5 rounded-full bg-[#0F766E] flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <Button
              onClick={() => setStep(2)}
              disabled={!selectedServiceId}
              className="w-full mt-6 bg-[#0F766E] hover:bg-[#115E59] text-white py-5"
            >
              Continue <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}

        {/* Step 2: Date + Time */}
        {step === 2 && (
          <div>
            <h2 className="text-xl font-bold tracking-tight mb-1">Pick date & time</h2>
            <p className="text-sm text-black/40 mb-6">
              {selectedService?.name} — {selectedService?.durationMinutes} min — €{selectedService ? (selectedService.price / 100).toFixed(2) : ""}
            </p>

            <div className="mb-6">
              <Label className="text-xs font-medium text-black/60 mb-2 block">Date</Label>
              <Input
                type="date"
                value={selectedDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border-black/10"
              />
            </div>

            <div>
              <Label className="text-xs font-medium text-black/60 mb-2 block">Available Times</Label>
              {slotsLoading ? (
                <div className="flex gap-2 flex-wrap">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-16 h-9 rounded bg-black/5 animate-pulse" />
                  ))}
                </div>
              ) : slots.length > 0 ? (
                <div className="flex gap-2 flex-wrap">
                  {slots.filter((s) => s.available).map((s) => (
                    <button
                      key={s.time}
                      onClick={() => setSelectedTime(s.time)}
                      className={`px-3 py-2 rounded-md border text-xs font-medium transition-all ${
                        selectedTime === s.time
                          ? "border-[#0F766E] bg-[#0F766E] text-white"
                          : "border-black/10 hover:border-[#0F766E]/30"
                      }`}
                    >
                      {s.time}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-black/40 py-4">No available slots for this date. Try another day.</p>
              )}
            </div>

            <Button
              onClick={() => setStep(3)}
              disabled={!selectedTime}
              className="w-full mt-6 bg-[#0F766E] hover:bg-[#115E59] text-white py-5"
            >
              Continue <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}

        {/* Step 3: Pet + Contact Info */}
        {step === 3 && (
          <div>
            <h2 className="text-xl font-bold tracking-tight mb-1">Your details</h2>
            <p className="text-sm text-black/40 mb-6">Tell us about you and your pet</p>

            <div className="space-y-4">
              <div>
                <Label className="text-xs font-medium text-black/60 mb-1.5 block">Your Name *</Label>
                <Input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="John Smith" className="border-black/10" />
              </div>
              <div>
                <Label className="text-xs font-medium text-black/60 mb-1.5 block">Phone Number *</Label>
                <Input value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} placeholder="+30 694 xxx xxxx" className="border-black/10" />
              </div>
              <div>
                <Label className="text-xs font-medium text-black/60 mb-1.5 block">Email (optional)</Label>
                <Input value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} placeholder="john@example.com" type="email" className="border-black/10" />
              </div>
              <div className="border-t border-black/5 pt-4">
                <Label className="text-xs font-medium text-black/60 mb-1.5 block">Pet Name *</Label>
                <Input value={petName} onChange={(e) => setPetName(e.target.value)} placeholder="Buddy" className="border-black/10" />
              </div>
              <div>
                <Label className="text-xs font-medium text-black/60 mb-1.5 block">Breed (optional)</Label>
                <Input value={petBreed} onChange={(e) => setPetBreed(e.target.value)} placeholder="Golden Retriever" className="border-black/10" />
              </div>
              <div>
                <Label className="text-xs font-medium text-black/60 mb-1.5 block">Pet Size *</Label>
                <div className="flex gap-2">
                  {(["small", "medium", "large"] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => setPetSize(size)}
                      className={`flex-1 py-2 rounded-md border text-xs font-medium capitalize transition-all ${
                        petSize === size
                          ? "border-[#0F766E] bg-[#0F766E] text-white"
                          : "border-black/10 hover:border-[#0F766E]/30"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="bg-black/[0.02] border border-black/10 rounded-lg p-4 mt-6">
              <h3 className="text-xs font-semibold mb-2 text-black/60">Booking Summary</h3>
              <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                <span className="text-black/40">Service</span>
                <span className="font-medium">{selectedService?.name}</span>
                <span className="text-black/40">Date</span>
                <span className="font-medium">{new Date(selectedDate + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span>
                <span className="text-black/40">Time</span>
                <span className="font-medium">{selectedTime}</span>
                <span className="text-black/40">Price</span>
                <span className="font-bold">€{selectedService ? (selectedService.price / 100).toFixed(2) : ""}</span>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-500 mt-3">{error}</p>
            )}

            <Button
              onClick={handleSubmit}
              disabled={submitting || !ownerName || !ownerPhone || !petName}
              className="w-full mt-6 bg-[#0F766E] hover:bg-[#115E59] text-white py-5"
            >
              {submitting ? "Booking..." : "Confirm Booking"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
