import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Scissors } from "lucide-react";

export default function NotFound() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#FAFAF9]">
      <div className="text-center">
        <div className="w-12 h-12 rounded-lg bg-black/5 flex items-center justify-center mx-auto mb-4">
          <Scissors className="w-6 h-6 text-black/20" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-2">404</h1>
        <p className="text-sm text-black/50 mb-6">Page not found</p>
        <Button
          onClick={() => navigate("/")}
          className="bg-[#0F766E] hover:bg-[#115E59] text-white"
        >
          Back to home
        </Button>
      </div>
    </div>
  );
}
