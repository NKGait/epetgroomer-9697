import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { authClient } from "@/lib/auth";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Scissors, ArrowRight, ArrowLeft, Check } from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const DEFAULT_HOURS = DAYS.reduce(
  (acc, day) => ({
    ...acc,
    [day]: day === "Sunday" ? { enabled: false, start: "09:00", end: "17:00" } : { enabled: true, start: "09:00", end: "18:00" },
  }),
  {} as Record<string, { enabled: boolean; start: string; end: string }>
);

export default function Onboarding() {
  const [, navigate] = useLocation();
  const { data: session, isPending } = authClient.useSession();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkingProfile, setCheckingProfile] = useState(true);

  // Step 1
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");

  // Step 2
  const [workingHours, setWorkingHours] = useState(DEFAULT_HOURS);

  // Step 3
  const [serviceName, setServiceName] = useState("");
  const [serviceDuration, setServiceDuration] = useState("60");
  const [servicePrice, setServicePrice] = useState("");
  const [servicePetSize, setServicePetSize] = useState("all");

  // Redirect if not signed in, or if already onboarded
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      navigate("/sign-up");
      return;
    }
    // Check if already onboarded
    const check = async () => {
      try {
        const res = await api.get<{ profile: { onboardingComplete: boolean } | null }>("/groomers/me");
        if (res.profile?.onboardingComplete) {
          navigate("/dashboard");
          return;
        }
      } catch {
        // Not a groomer yet — that's fine, continue onboarding
      }
      setCheckingProfile(false);
    };
    check();
  }, [session, isPending, navigate]);

  const toggleDay = (day: string) => {
    setWorkingHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], enabled: !prev[day].enabled },
    }));
  };

  const updateHours = (day: string, field: "start" | "end", value: string) => {
    setWorkingHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleComplete = async () => {
    setLoading(true);
    setError("");

    try {
      await api.post<{ profile: { id: string } }>("/groomers/onboarding", {
        businessName,
        description,
        address,
        workingHours,
      });

      if (serviceName && servicePrice) {
        await api.post("/services", {
          name: serviceName,
          durationMinutes: parseInt(serviceDuration),
          price: Math.round(parseFloat(servicePrice) * 100),
          petSizeCategory: servicePetSize,
        });
      }

      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (isPending || checkingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF9]">
        <div className="w-10 h-10 rounded-lg bg-[#0F766E] flex items-center justify-center animate-pulse">
          <Scissors className="w-5 h-5 text-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-[#FAFAF9]">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all ${
                s <= step ? "bg-[#0F766E] w-12" : "bg-black/10 w-8"
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <Card className="border border-black/10 shadow-none">
            <CardHeader>
              <div className="w-10 h-10 rounded-lg bg-[#0F766E] flex items-center justify-center mb-2">
                <Scissors className="w-5 h-5 text-white" />
              </div>
              <CardTitle>Your Business</CardTitle>
              <CardDescription className="text-black/60">
                Tell us about your grooming business
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>
              )}
              <div className="space-y-2">
                <Label htmlFor="businessName">Business name *</Label>
                <Input
                  id="businessName"
                  placeholder="Fluffy Paws Grooming"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Professional pet grooming services..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address / City</Label>
                <Input
                  id="address"
                  placeholder="Athens, Greece"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <Button
                onClick={() => setStep(2)}
                disabled={!businessName}
                className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white"
              >
                Next <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="border border-black/10 shadow-none">
            <CardHeader>
              <CardTitle>Working Hours</CardTitle>
              <CardDescription className="text-black/60">
                Set your weekly availability
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {DAYS.map((day) => (
                <div key={day} className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                      workingHours[day].enabled
                        ? "bg-[#0F766E] border-[#0F766E]"
                        : "border-black/20 bg-white"
                    }`}
                  >
                    {workingHours[day].enabled && <Check className="w-3 h-3 text-white" />}
                  </button>
                  <span className="w-24 text-sm font-medium">{day}</span>
                  {workingHours[day].enabled ? (
                    <div className="flex items-center gap-2">
                      <Input
                        type="time"
                        value={workingHours[day].start}
                        onChange={(e) => updateHours(day, "start", e.target.value)}
                        className="w-28 text-sm h-8"
                      />
                      <span className="text-black/40">–</span>
                      <Input
                        type="time"
                        value={workingHours[day].end}
                        onChange={(e) => updateHours(day, "end", e.target.value)}
                        className="w-28 text-sm h-8"
                      />
                    </div>
                  ) : (
                    <span className="text-sm text-black/40">Closed</span>
                  )}
                </div>
              ))}
              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  className="flex-1 bg-[#0F766E] hover:bg-[#115E59] text-white"
                >
                  Next <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card className="border border-black/10 shadow-none">
            <CardHeader>
              <CardTitle>Your First Service</CardTitle>
              <CardDescription className="text-black/60">
                Add a service you offer (you can add more later)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>
              )}
              <div className="space-y-2">
                <Label htmlFor="serviceName">Service name</Label>
                <Input
                  id="serviceName"
                  placeholder="Full Grooming"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="serviceDuration">Duration (min)</Label>
                  <Input
                    id="serviceDuration"
                    type="number"
                    value={serviceDuration}
                    onChange={(e) => setServiceDuration(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="servicePrice">Price (€)</Label>
                  <Input
                    id="servicePrice"
                    type="number"
                    step="0.01"
                    placeholder="30.00"
                    value={servicePrice}
                    onChange={(e) => setServicePrice(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Pet size</Label>
                <div className="flex gap-2">
                  {["all", "small", "medium", "large"].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setServicePetSize(size)}
                      className={`px-3 py-1.5 rounded-md text-sm capitalize transition-colors ${
                        servicePetSize === size
                          ? "bg-[#0F766E] text-white"
                          : "bg-black/5 text-black/70 hover:bg-black/10"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button
                  onClick={handleComplete}
                  disabled={loading}
                  className="flex-1 bg-[#0F766E] hover:bg-[#115E59] text-white"
                >
                  {loading ? "Setting up..." : "Complete Setup"}{" "}
                  {!loading && <Check className="w-4 h-4 ml-2" />}
                </Button>
              </div>
              <button
                onClick={handleComplete}
                disabled={loading}
                className="w-full text-center text-sm text-black/40 hover:text-black/60"
              >
                Skip — I'll add services later
              </button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
