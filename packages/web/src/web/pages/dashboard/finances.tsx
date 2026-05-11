import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Calendar, CheckCircle, AlertTriangle } from "lucide-react";

interface Stats {
  monthlyRevenue: number;
  monthlyBookings: number;
  completedBookings: number;
  noShowRate: number;
  todayAppointments: number;
}

interface MonthData {
  month: string;
  revenue: number;
  bookings: number;
}

export default function FinancesPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [chartData, setChartData] = useState<MonthData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, chartRes] = await Promise.all([
          api.get<{ stats: Stats }>("/dashboard/stats"),
          api.get<{ data: MonthData[] }>("/dashboard/revenue-chart"),
        ]);
        setStats(statsRes.stats);
        setChartData(chartRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 1);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="h-8 w-40 bg-black/5 rounded animate-pulse" />
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-black/5 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Finances</h1>
          <p className="text-sm text-black/50 mt-0.5">Revenue and booking analytics</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border border-black/10 shadow-none">
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-black/50 uppercase tracking-wider">Revenue</span>
                <TrendingUp className="w-4 h-4 text-[#0F766E]" />
              </div>
              <p className="text-2xl font-bold">€{((stats?.monthlyRevenue || 0) / 100).toFixed(0)}</p>
              <p className="text-xs text-black/40 mt-0.5">This month</p>
            </CardContent>
          </Card>

          <Card className="border border-black/10 shadow-none">
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-black/50 uppercase tracking-wider">Bookings</span>
                <Calendar className="w-4 h-4 text-[#0F766E]" />
              </div>
              <p className="text-2xl font-bold">{stats?.monthlyBookings || 0}</p>
              <p className="text-xs text-black/40 mt-0.5">Total this month</p>
            </CardContent>
          </Card>

          <Card className="border border-black/10 shadow-none">
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-black/50 uppercase tracking-wider">Completed</span>
                <CheckCircle className="w-4 h-4 text-black/30" />
              </div>
              <p className="text-2xl font-bold">{stats?.completedBookings || 0}</p>
              <p className="text-xs text-black/40 mt-0.5">This month</p>
            </CardContent>
          </Card>

          <Card className="border border-black/10 shadow-none">
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-black/50 uppercase tracking-wider">No-show</span>
                <AlertTriangle className="w-4 h-4 text-black/30" />
              </div>
              <p className="text-2xl font-bold">{stats?.noShowRate || 0}%</p>
              <p className="text-xs text-black/40 mt-0.5">Rate this month</p>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Chart */}
        <Card className="border border-black/10 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Revenue — Last 6 Months</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm text-black/40">No data yet</p>
              </div>
            ) : (
              <div className="flex items-end gap-3 h-48 pt-4">
                {chartData.map((d, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs font-medium text-black/60">
                      €{(d.revenue / 100).toFixed(0)}
                    </span>
                    <div
                      className="w-full rounded-t-md bg-[#0F766E] transition-all min-h-[4px]"
                      style={{
                        height: `${Math.max((d.revenue / maxRevenue) * 150, 4)}px`,
                      }}
                    />
                    <span className="text-[10px] text-black/40">{d.month}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bookings Chart */}
        <Card className="border border-black/10 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Bookings — Last 6 Months</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm text-black/40">No data yet</p>
              </div>
            ) : (
              <div className="flex items-end gap-3 h-48 pt-4">
                {chartData.map((d, i) => {
                  const maxBookings = Math.max(...chartData.map((x) => x.bookings), 1);
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-xs font-medium text-black/60">{d.bookings}</span>
                      <div
                        className="w-full rounded-t-md bg-black/80 transition-all min-h-[4px]"
                        style={{
                          height: `${Math.max((d.bookings / maxBookings) * 150, 4)}px`,
                        }}
                      />
                      <span className="text-[10px] text-black/40">{d.month}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
