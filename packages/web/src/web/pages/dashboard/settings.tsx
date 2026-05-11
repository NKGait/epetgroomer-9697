import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Check, Save, Copy, Calendar } from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface GroomerProfile {
  id: string;
  businessName: string;
  description: string | null;
  address: string | null;
  city: string | null;
  workingHours: string | null;
  isActive: boolean;
  slug: string;
  viberOptIn: boolean;
  stripeConnected: boolean;
}

type WorkingHours = Record<string, { enabled: boolean; start: string; end: string }>;

export default function SettingsPage() {
  const [profile, setProfile] = useState<GroomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [viberOptIn, setViberOptIn] = useState(false);
  const [stripeConnected, setStripeConnected] = useState(false);
  const [workingHours, setWorkingHours] = useState<WorkingHours>({});
  const [icalUrl, setIcalUrl] = useState<string | null>(null);
  const [icalCopied, setIcalCopied] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get<{ profile: GroomerProfile }>("/groomers/me");
        if (res.profile) {
          setProfile(res.profile);
          setBusinessName(res.profile.businessName);
          setDescription(res.profile.description || "");
          setAddress(res.profile.address || "");
          setCity(res.profile.city || "");
          setViberOptIn(res.profile.viberOptIn || false);
          setStripeConnected(res.profile.stripeConnected || false);
          setWorkingHours(
            res.profile.workingHours ? JSON.parse(res.profile.workingHours) : {}
          );
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
    // Fetch iCal URL
    api.get<{ ical_url: string | null }>("/groomers/me/ical-url")
      .then((r) => setIcalUrl(r.ical_url))
      .catch(() => {});
  }, []);

  const toggleDay = (day: string) => {
    setWorkingHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        enabled: !prev[day]?.enabled,
        start: prev[day]?.start || "09:00",
        end: prev[day]?.end || "18:00",
      },
    }));
  };

  const updateHours = (day: string, field: "start" | "end", value: string) => {
    setWorkingHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await api.put("/groomers/me", {
        businessName,
        description: description || null,
        address: address || null,
        city: city || null,
        viberOptIn,
        stripeConnected,
        workingHours: JSON.stringify(workingHours),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <div className="h-8 w-32 bg-black/5 rounded animate-pulse" />
          <div className="h-64 bg-black/5 rounded-lg animate-pulse" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Settings</h1>
          <p className="text-sm text-black/50 mt-0.5">Manage your business profile</p>
        </div>

        {/* Business Info */}
        <Card className="border border-black/10 shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Business Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Business name</Label>
              <Input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Full street address"
              />
            </div>
            <div className="space-y-2">
              <Label>City</Label>
              <Input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Athens, Thessaloniki"
              />
              <p className="text-xs text-black/40">Used for marketplace search. Customers will find you by city.</p>
            </div>
          </CardContent>
        </Card>

        {/* Integrations */}
        <Card className="border border-black/10 shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Integrations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Viber Notifications</p>
                <p className="text-xs text-black/40">Receive booking notifications via Viber</p>
              </div>
              <button
                onClick={() => setViberOptIn(!viberOptIn)}
                className={`w-10 h-6 rounded-full transition-colors relative ${
                  viberOptIn ? "bg-[#0F766E]" : "bg-black/10"
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${
                  viberOptIn ? "left-5" : "left-1"
                }`} />
              </button>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Stripe Payments</p>
                <p className="text-xs text-black/40">
                  {stripeConnected ? "Connected — accept online payments" : "Connect to accept online payments"}
                </p>
              </div>
              <Button
                variant={stripeConnected ? "outline" : "default"}
                size="sm"
                onClick={() => setStripeConnected(!stripeConnected)}
                className={stripeConnected ? "border-black/10 text-xs" : "bg-[#0F766E] hover:bg-[#115E59] text-white text-xs"}
              >
                {stripeConnected ? "Connected ✓" : "Connect Stripe"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Working Hours */}
        <Card className="border border-black/10 shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Working Hours</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {DAYS.map((day) => (
              <div key={day} className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                    workingHours[day]?.enabled
                      ? "bg-[#0F766E] border-[#0F766E]"
                      : "border-black/20 bg-white"
                  }`}
                >
                  {workingHours[day]?.enabled && <Check className="w-3 h-3 text-white" />}
                </button>
                <span className="w-24 text-sm font-medium">{day}</span>
                {workingHours[day]?.enabled ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="time"
                      value={workingHours[day]?.start || "09:00"}
                      onChange={(e) => updateHours(day, "start", e.target.value)}
                      className="w-28 text-sm h-8"
                    />
                    <span className="text-black/40">–</span>
                    <Input
                      type="time"
                      value={workingHours[day]?.end || "18:00"}
                      onChange={(e) => updateHours(day, "end", e.target.value)}
                      className="w-28 text-sm h-8"
                    />
                  </div>
                ) : (
                  <span className="text-sm text-black/40">Closed</span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Calendar Sync */}
        <Card className="border border-black/10 shadow-none">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0F766E]" />
              Συγχρονισμός Ημερολογίου
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {icalUrl ? (
              <>
                <div className="flex items-center gap-2">
                  <Input
                    value={icalUrl}
                    readOnly
                    className="text-xs font-mono border-black/10 bg-black/[0.02] text-black/60 flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-black/10 shrink-0 gap-1.5 text-xs"
                    onClick={() => {
                      navigator.clipboard.writeText(icalUrl);
                      setIcalCopied(true);
                      setTimeout(() => setIcalCopied(false), 2000);
                    }}
                  >
                    {icalCopied ? <Check className="w-3.5 h-3.5 text-[#0F766E]" /> : <Copy className="w-3.5 h-3.5" />}
                    {icalCopied ? "Αντιγράφηκε" : "Αντιγραφή"}
                  </Button>
                </div>
                <p className="text-xs text-black/40">
                  Επικολλήστε αυτό το link στο Google Calendar ή Apple Calendar για να βλέπετε τα ραντεβού σας αυτόματα.
                </p>
              </>
            ) : (
              <p className="text-xs text-black/40">
                Δεν υπάρχει διαθέσιμο iCal link ακόμα. Ολοκληρώστε το onboarding για να ενεργοποιηθεί.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Save */}
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-[#0F766E] hover:bg-[#115E59] text-white"
        >
          {saved ? (
            <>
              <Check className="w-4 h-4 mr-2" /> Saved
            </>
          ) : saving ? (
            "Saving..."
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" /> Save Changes
            </>
          )}
        </Button>
      </div>
    </DashboardLayout>
  );
}
