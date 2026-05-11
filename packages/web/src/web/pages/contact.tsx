import { useEffect, useState } from "react";
import PublicNav from "@/components/layout/public-nav";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, MapPin, Send } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = "Επικοινωνία | ePetGroomers";
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <PublicNav />
      <main className="flex-1">
        <section className="max-w-3xl mx-auto px-4 pt-12 pb-16">
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#111111] mb-2">
            Επικοινωνία
          </h1>
          <p className="text-sm text-[#6B7280] mb-10">
            Έχετε ερωτήσεις; Θα χαρούμε να σας βοηθήσουμε.
          </p>

          <div className="grid sm:grid-cols-2 gap-8">
            {/* Contact Info */}
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#0F766E]/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-[#0F766E]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">Email</h3>
                  <p className="text-xs text-[#6B7280]">epetgroomers@gmail.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#0F766E]/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4 text-[#0F766E]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">Τοποθεσία</h3>
                  <p className="text-xs text-[#6B7280]">Αθήνα, Ελλάδα</p>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="bg-white border border-black/10 rounded-lg p-5">
              {submitted ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 rounded-full bg-[#0F766E]/10 flex items-center justify-center mx-auto mb-3">
                    <Send className="w-5 h-5 text-[#0F766E]" />
                  </div>
                  <h3 className="font-semibold text-sm text-[#111111] mb-1">Ευχαριστούμε!</h3>
                  <p className="text-xs text-[#6B7280]">Θα επικοινωνήσουμε μαζί σας σύντομα.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Όνομα</Label>
                    <Input placeholder="Το όνομά σας" required />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Email</Label>
                    <Input type="email" placeholder="you@example.com" required />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Μήνυμα</Label>
                    <Textarea placeholder="Πώς μπορούμε να βοηθήσουμε;" rows={4} required />
                  </div>
                  <Button type="submit" className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white">
                    Αποστολή
                  </Button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
