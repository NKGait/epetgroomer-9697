import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { authClient } from "@/lib/auth";
import { derivePassword } from "@/lib/auth-helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Scissors } from "lucide-react";

export default function SignIn() {
  const [, navigate] = useLocation();
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const redirectTo = params.get("redirect") || null;
  const skipRedirect = params.get("skipRedirect") === "true";

  const { data: session, isPending } = authClient.useSession();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roleRedirect = (role: string) => {
    if (redirectTo) { navigate(redirectTo); return; }
    if (role === "admin") navigate("/admin");
    else if (role === "groomer") navigate("/dashboard");
    else navigate("/");
  };

  useEffect(() => {
    if (!isPending && session?.user && !skipRedirect) {
      roleRedirect((session.user as any).role);
    }
  }, [session, isPending, skipRedirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError("");

    try {
      const password = derivePassword(email);
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        setError("No account found with this email, or the account was created differently. Try signing up.");
      } else {
        roleRedirect((result.data?.user as any)?.role || "customer");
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
        </div>

        <Card className="border border-black/10 shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Welcome back</CardTitle>
            <CardDescription className="text-black/60">Enter your email to continue</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>
              )}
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
                disabled={loading || !email.trim()}
              >
                {loading ? "Signing in..." : "Continue"}
              </Button>
            </form>
            <div className="mt-4 text-center text-sm text-black/60">
              Don't have an account?{" "}
              <a href="/sign-up" className="text-[#0F766E] hover:underline font-medium">
                Sign up
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
