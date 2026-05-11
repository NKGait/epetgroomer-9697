import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, TrendingUp, Users, AlertTriangle, Clock } from "lucide-react";
import { format, isToday, parseISO } from "date-fns";

interface Stats {
  monthlyRevenue: number;
  monthlyBookings: number;
  completedBookings: number;
  noShowRate: number;
  todayAppointments: number;
}

interface Appointment {
  id: string;
  startTime: string;
  endTime: string;
  status: string;
  customerName: string;
  petName: string;
  serviceName: string;
  servicePrice: number;
}

export default function DashboardHome() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [todayAppts, setTodayAppts] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, apptsRes] = await Promise.all([
          api.get<{ stats: Stats }>("/dashboard/stats"),
          api.get<{ appointments: Appointment[] }>(
            `/appointments?start=${new Date(new Date().setHours(0, 0, 0, 0)).toISOString()}&end=${new Date(new Date().setHours(23, 59, 59, 999)).toISOString()}`
          ),
        ]);
        setStats(statsRes.stats);
        setTodayAppts(apptsRes.appointments || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "bg-[#0F766E]/10 text-[#0F766E] border-0";
      case "completed": return "bg-black/5 text-black/70 border-0";
      case "pending": return "bg-black/5 text-black/50 border-0";
      case "no_show": return "bg-black/10 text-black/40 border-0";
      default: return "bg-black/5 text-black/50 border-0";
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="h-8 bg-black/5 rounded w-48 animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-black/5 rounded-lg animate-pulse" />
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
          <h1 className="text-xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-black/50 mt-0.5">
            {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
        </div>

        {/* Stats Grid */}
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
              <p className="text-xs text-black/40 mt-0.5">This month</p>
            </CardContent>
          </Card>

          <Card className="border border-black/10 shadow-none">
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-black/50 uppercase tracking-wider">Today</span>
                <Clock className="w-4 h-4 text-[#0F766E]" />
              </div>
              <p className="text-2xl font-bold">{stats?.todayAppointments || 0}</p>
              <p className="text-xs text-black/40 mt-0.5">Appointments</p>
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

        {/* Today's Appointments */}
        <Card className="border border-black/10 shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            {todayAppts.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-10 h-10 text-black/15 mx-auto mb-3" />
                <p className="text-sm text-black/40">No appointments today</p>
                <a
                  href="/dashboard/calendar"
                  className="text-sm text-[#0F766E] hover:underline mt-1 inline-block"
                >
                  View calendar
                </a>
              </div>
            ) : (
              <div className="space-y-2">
                {todayAppts.map((appt) => (
                  <div
                    key={appt.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-black/[0.02] hover:bg-black/[0.04] transition-colors"
                  >
                    <div className="text-center min-w-[50px]">
                      <p className="text-sm font-semibold">
                        {format(new Date(appt.startTime), "HH:mm")}
                      </p>
                      <p className="text-[10px] text-black/40">
                        {format(new Date(appt.endTime), "HH:mm")}
                      </p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {appt.customerName || "Walk-in"}
                      </p>
                      <p className="text-xs text-black/50 truncate">
                        {appt.serviceName}
                        {appt.petName && ` · ${appt.petName}`}
                      </p>
                    </div>
                    <Badge className={statusColor(appt.status)} variant="secondary">
                      {appt.status.replace("_", " ")}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
