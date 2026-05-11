import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { authClient } from "@/lib/auth";
import { derivePassword } from "@/lib/auth-helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Scissors } from "lucide-react";

export default function SignUp() {
  const [, navigate] = useLocation();
  const { data: session, isPending } = authClient.useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isPending && session?.user) {
      const role = (session.user as any).role;
      if (role === "admin") navigate("/admin");
      else if (role === "groomer") navigate("/dashboard");
      else navigate("/");
    }
  }, [session, isPending, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setLoading(true);
    setError("");

    try {
      const password = derivePassword(email);
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      if (result.error) {
        // If account already exists, try signing in instead
        if (result.error.message?.toLowerCase().includes("already") || result.error.code === "USER_ALREADY_EXISTS") {
          const signInResult = await authClient.signIn.email({
            email: email.trim(),
            password,
          });
          if (signInResult.error) {
            setError("An account with this email already exists. Try signing in.");
          } else {
            const role = (signInResult.data?.user as any)?.role;
            if (role === "admin") navigate("/admin");
            else if (role === "groomer") navigate("/dashboard");
            else navigate("/");
          }
        } else {
          setError(result.error.message || "Sign up failed. Please try again.");
        }
      } else {
        const role = (result.data?.user as any)?.role;
        if (role === "admin") navigate("/admin");
        else if (role === "groomer") navigate("/dashboard");
        else navigate("/onboarding");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (isPending) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#FAFAF9]">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-lg bg-[#0F766E] flex items-center justify-center mb-4">
            <Scissors className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">ePetGroomers</h1>
          <p className="text-sm text-black/60 mt-1">Start managing your grooming business</p>
        </div>

        <Card className="border border-black/10 shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Create your account</CardTitle>
            <CardDescription className="text-black/60">Set up in under 5 minutes</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>
              )}
              <div className="space-y-2">
                <Label htmlFor="name">Your name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Maria Papadopoulou"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white"
                disabled={loading || !name.trim() || !email.trim()}
              >
                {loading ? "Creating account..." : "Get Started"}
              </Button>
            </form>
            <div className="mt-4 text-center text-sm text-black/60">
              Already have an account?{" "}
              <a href="/sign-in" className="text-[#0F766E] hover:underline font-medium">
                Sign in
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
