import { useState } from "react";
import { useLocation } from "wouter";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, ArrowLeft } from "lucide-react";

export default function AdminCreateGroomer() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!email || !businessName) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/groomers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, businessName, city: city || undefined, description: description || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create groomer");
      setSuccess(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <AdminLayout>
        <div className="max-w-md mx-auto text-center py-16">
          <div className="w-14 h-14 rounded-full bg-[#0F766E]/10 flex items-center justify-center mx-auto mb-4">
            <Check className="w-7 h-7 text-[#0F766E]" />
          </div>
          <h2 className="text-xl font-bold tracking-tight mb-2">Groomer Created!</h2>
          <p className="text-sm text-black/50 mb-6">
            <strong>{businessName}</strong> has been added to the platform.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => navigate("/admin/groomers")} className="border-black/10 text-xs">
              View All Groomers
            </Button>
            <Button onClick={() => { setSuccess(false); setEmail(""); setBusinessName(""); setCity(""); setDescription(""); }} className="bg-[#0F766E] hover:bg-[#115E59] text-white text-xs">
              Add Another
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Button variant="ghost" size="sm" onClick={() => navigate("/admin/groomers")} className="mb-4 text-xs text-black/40">
        <ArrowLeft className="w-3 h-3 mr-1" /> Back to Groomers
      </Button>

      <h1 className="text-xl font-bold tracking-tight mb-1">Add Groomer</h1>
      <p className="text-sm text-black/40 mb-6">Admin-assisted onboarding — create a groomer profile</p>

      <div className="max-w-md space-y-4">
        <div>
          <Label className="text-xs font-medium text-black/60 mb-1.5 block">Email *</Label>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="groomer@example.com" type="email" className="border-black/10" />
        </div>
        <div>
          <Label className="text-xs font-medium text-black/60 mb-1.5 block">Business Name *</Label>
          <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Happy Paws Grooming" className="border-black/10" />
        </div>
        <div>
          <Label className="text-xs font-medium text-black/60 mb-1.5 block">City</Label>
          <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Athens" className="border-black/10" />
        </div>
        <div>
          <Label className="text-xs font-medium text-black/60 mb-1.5 block">Description</Label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of the business..."
            className="w-full border border-black/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]/40 resize-none h-24"
          />
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}

        <Button
          onClick={handleSubmit}
          disabled={submitting || !email || !businessName}
          className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white py-5"
        >
          {submitting ? "Creating..." : "Create Groomer Profile"}
        </Button>
      </div>
    </AdminLayout>
  );
}
