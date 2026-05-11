import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Button } from "@/components/ui/button";
import { Star, Check, X, Plus } from "lucide-react";
import { useLocation } from "wouter";

interface Groomer {
  id: string;
  businessName: string;
  slug: string;
  city: string | null;
  email: string;
  isActive: boolean;
  featured: boolean;
  onboardingComplete: boolean;
  serviceCount: number;
  totalBookings: number;
  createdAt: string;
}

export default function AdminGroomers() {
  const [, navigate] = useLocation();
  const [groomers, setGroomers] = useState<Groomer[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchGroomers = () => {
    setLoading(true);
    fetch("/api/admin/groomers", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setGroomers(d.groomers || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(fetchGroomers, []);

  const toggle = async (id: string, field: "isActive" | "featured", value: boolean) => {
    await fetch(`/api/admin/groomers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ [field]: value }),
    });
    setGroomers((prev) =>
      prev.map((g) => (g.id === id ? { ...g, [field]: value } : g))
    );
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight mb-1">Groomers</h1>
          <p className="text-sm text-black/40">{groomers.length} registered</p>
        </div>
        <Button
          onClick={() => navigate("/admin/create-groomer")}
          className="bg-[#0F766E] hover:bg-[#115E59] text-white text-xs"
        >
          <Plus className="w-3 h-3 mr-1" /> Add Groomer
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-black/10 rounded-lg p-4 animate-pulse">
              <div className="h-4 bg-black/5 rounded w-1/3 mb-2" />
              <div className="h-3 bg-black/5 rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : groomers.length > 0 ? (
        <div className="border border-black/10 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-black/5 bg-black/[0.02]">
                  <th className="text-left px-4 py-2.5 font-medium text-black/50">Business</th>
                  <th className="text-left px-4 py-2.5 font-medium text-black/50 hidden sm:table-cell">City</th>
                  <th className="text-left px-4 py-2.5 font-medium text-black/50 hidden md:table-cell">Email</th>
                  <th className="text-center px-4 py-2.5 font-medium text-black/50">Services</th>
                  <th className="text-center px-4 py-2.5 font-medium text-black/50">Bookings</th>
                  <th className="text-center px-4 py-2.5 font-medium text-black/50">Active</th>
                  <th className="text-center px-4 py-2.5 font-medium text-black/50">Featured</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {groomers.map((g) => (
                  <tr key={g.id} className="hover:bg-black/[0.01]">
                    <td className="px-4 py-3 font-medium">{g.businessName}</td>
                    <td className="px-4 py-3 text-black/50 hidden sm:table-cell">{g.city || "—"}</td>
                    <td className="px-4 py-3 text-black/50 hidden md:table-cell">{g.email}</td>
                    <td className="px-4 py-3 text-center text-black/50">{g.serviceCount}</td>
                    <td className="px-4 py-3 text-center text-black/50">{g.totalBookings}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggle(g.id, "isActive", !g.isActive)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                          g.isActive ? "bg-[#0F766E]/10 text-[#0F766E]" : "bg-black/5 text-black/20"
                        }`}
                      >
                        {g.isActive ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggle(g.id, "featured", !g.featured)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                          g.featured ? "bg-[#0F766E]/10 text-[#0F766E]" : "bg-black/5 text-black/20"
                        }`}
                      >
                        <Star className={`w-3 h-3 ${g.featured ? "fill-[#0F766E]" : ""}`} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 border border-dashed border-black/10 rounded-lg">
          <p className="text-sm text-black/40">No groomers registered yet</p>
        </div>
      )}
    </AdminLayout>
  );
}
