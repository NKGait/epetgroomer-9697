import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { authClient } from "@/lib/auth";
import { api } from "@/lib/api";
import { Scissors } from "lucide-react";

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { data: session, isPending } = authClient.useSession();
  const [, navigate] = useLocation();
  const [checking, setChecking] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      navigate("/sign-in");
      return;
    }

    // Check if groomer has completed onboarding
    const checkOnboarding = async () => {
      try {
        const res = await api.get<{ profile: { onboardingComplete: boolean } | null }>("/groomers/me");
        if (!res.profile || !res.profile.onboardingComplete) {
          navigate("/onboarding");
        } else {
          setReady(true);
        }
      } catch {
        // If 403 (not a groomer yet), send to onboarding
        navigate("/onboarding");
      } finally {
        setChecking(false);
      }
    };

    checkOnboarding();
  }, [session, isPending, navigate]);

  if (isPending || checking || !ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#0F766E] flex items-center justify-center animate-pulse">
            <Scissors className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm text-black/40">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
