import { useEffect } from "react";
import { useLocation } from "wouter";
import { authClient } from "@/lib/auth";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      navigate("/sign-in?redirect=/admin&skipRedirect=true");
      return;
    }
    if ((session.user as any).role !== "admin") {
      navigate("/");
    }
  }, [session, isPending, navigate]);

  if (isPending) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-pulse text-sm text-black/40">Loading...</div>
      </div>
    );
  }

  if (!session?.user || (session.user as any).role !== "admin") {
    return null;
  }

  return <>{children}</>;
}
