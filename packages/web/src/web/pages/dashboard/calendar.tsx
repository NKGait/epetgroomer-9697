import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalIcon,
} from "lucide-react";
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  isSameDay,
  setHours,
  setMinutes,
  addMinutes,
} from "date-fns";

interface Appointment {
  id: string;
  startTime: string;
  endTime: string;
  status: string;
  customerName: string;
  petName: string;
  serviceName: string;
  servicePrice: number;
  customerId: string;
  petId: string;
  serviceId: string;
}

interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
}

interface Pet {
  id: string;
  name: string;
  customerId: string;
}

const HOURS = Array.from({ length: 13 }, (_, i) => i + 7); // 7:00 - 19:00

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"week" | "day">("week");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);

  // Booking dialog
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedHour, setSelectedHour] = useState("09:00");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedPet, setSelectedPet] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [bookingStatus, setBookingStatus] = useState("confirmed");
  const [saving, setSaving] = useState(false);

  // Detail dialog
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const fetchData = async () => {
    setLoading(true);
    const start = view === "week" ? weekStart : new Date(currentDate.setHours(0, 0, 0, 0));
    const end = view === "week" ? addDays(weekStart, 7) : new Date(currentDate.setHours(23, 59, 59, 999));

    try {
      const [apptsRes, servicesRes, customersRes] = await Promise.all([
        api.get<{ appointments: Appointment[] }>(
          `/appointments?start=${start.toISOString()}&end=${end.toISOString()}`
        ),
        api.get<{ services: Service[] }>("/services"),
        api.get<{ customers: Customer[] }>("/customers"),
      ]);
      setAppointments(apptsRes.appointments || []);
      setServices(servicesRes.services || []);
      setCustomers(customersRes.customers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentDate, view]);

  const fetchPetsForCustomer = async (customerId: string) => {
    try {
      const res = await api.get<{ pets: Pet[] }>(`/pets/customer/${customerId}`);
      setPets(res.pets || []);
    } catch {
      setPets([]);
    }
  };

  const handleSlotClick = (date: Date, hour: number) => {
    setSelectedDate(date);
    setSelectedHour(`${String(hour).padStart(2, "0")}:00`);
    setSelectedCustomer("");
    setSelectedPet("");
    setSelectedService("");
    setBookingStatus("confirmed");
    setPets([]);
    setBookingOpen(true);
  };

  const handleCreateBooking = async () => {
    if (!selectedDate || !selectedCustomer || !selectedService) return;
    setSaving(true);

    const service = services.find((s) => s.id === selectedService);
    if (!service) return;

    const [h, m] = selectedHour.split(":").map(Number);
    const startTime = setMinutes(setHours(selectedDate, h), m);
    const totalMinutes = service.durationMinutes + ((service as any).bufferTimeMinutes || 0);
    const endTime = addMinutes(startTime, totalMinutes);

    try {
      await api.post("/appointments", {
        customerId: selectedCustomer,
        petId: selectedPet || null,
        serviceId: selectedService,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        status: bookingStatus,
      });
      setBookingOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.put(`/appointments/${id}`, { status });
      fetchData();
      setDetailOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAppt = async (id: string) => {
    if (!confirm("Delete this appointment?")) return;
    try {
      await api.delete(`/appointments/${id}`);
      fetchData();
      setDetailOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const getAppointmentsForSlot = (date: Date, hour: number) => {
    return appointments.filter((a) => {
      const start = new Date(a.startTime);
      return isSameDay(start, date) && start.getHours() === hour;
    });
  };

  const statusColor = (status: string) => {
    if (status === "confirmed") return "bg-[#0F766E] text-white";
    if (status === "completed") return "bg-black/80 text-white";
    if (status === "pending") return "bg-black/10 text-black/70";
    if (status === "no_show") return "bg-black/20 text-black/50";
    return "bg-black/5 text-black/50";
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Calendar</h1>
            <p className="text-sm text-black/50 mt-0.5">
              {view === "week"
                ? `${format(weekStart, "MMM d")} – ${format(addDays(weekStart, 6), "MMM d, yyyy")}`
                : format(currentDate, "EEEE, MMMM d, yyyy")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                setSelectedDate(new Date());
                const now = new Date();
                setSelectedHour(`${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`);
                setBookingOpen(true);
              }}
              className="bg-[#0F766E] hover:bg-[#115E59] text-white text-xs"
              size="sm"
            >
              <Plus className="w-3 h-3 mr-1" /> Walk-in
            </Button>
            <div className="flex items-center border border-black/10 rounded-md">
              <button
                onClick={() => setView("day")}
                className={`px-3 py-1.5 text-xs font-medium rounded-l-md transition-colors ${
                  view === "day" ? "bg-[#0F766E] text-white" : "text-black/50 hover:bg-black/5"
                }`}
              >
                Day
              </button>
              <button
                onClick={() => setView("week")}
                className={`px-3 py-1.5 text-xs font-medium rounded-r-md transition-colors ${
                  view === "week" ? "bg-[#0F766E] text-white" : "text-black/50 hover:bg-black/5"
                }`}
              >
                Week
              </button>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() =>
                  view === "week"
                    ? setCurrentDate(subWeeks(currentDate, 1))
                    : setCurrentDate(addDays(currentDate, -1))
                }
                className="p-1.5 rounded-md hover:bg-black/5"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-2 py-1 text-xs font-medium rounded-md hover:bg-black/5"
              >
                Today
              </button>
              <button
                onClick={() =>
                  view === "week"
                    ? setCurrentDate(addWeeks(currentDate, 1))
                    : setCurrentDate(addDays(currentDate, 1))
                }
                className="p-1.5 rounded-md hover:bg-black/5"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="border border-black/10 rounded-lg overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-black/10">
                <th className="w-16 p-2 text-xs text-black/40 font-medium text-left" />
                {(view === "week" ? weekDays : [currentDate]).map((day) => (
                  <th
                    key={day.toISOString()}
                    className="p-2 text-center border-l border-black/10"
                  >
                    <p className="text-[10px] text-black/40 font-medium uppercase">
                      {format(day, "EEE")}
                    </p>
                    <p
                      className={`text-sm font-semibold mt-0.5 ${
                        isSameDay(day, new Date())
                          ? "w-7 h-7 rounded-full bg-[#0F766E] text-white flex items-center justify-center mx-auto"
                          : ""
                      }`}
                    >
                      {format(day, "d")}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOURS.map((hour) => (
                <tr key={hour} className="border-b border-black/5 last:border-0">
                  <td className="p-2 text-[11px] text-black/30 font-medium align-top w-16">
                    {String(hour).padStart(2, "0")}:00
                  </td>
                  {(view === "week" ? weekDays : [currentDate]).map((day) => {
                    const slotAppts = getAppointmentsForSlot(day, hour);
                    return (
                      <td
                        key={`${day.toISOString()}-${hour}`}
                        className="border-l border-black/5 p-1 align-top h-14 cursor-pointer hover:bg-[#0F766E]/5 transition-colors"
                        onClick={() => handleSlotClick(day, hour)}
                      >
                        {slotAppts.map((a) => (
                          <div
                            key={a.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAppt(a);
                              setDetailOpen(true);
                            }}
                            className={`text-[10px] px-1.5 py-1 rounded mb-0.5 truncate cursor-pointer ${statusColor(a.status)}`}
                          >
                            {a.customerName || "Booking"} · {a.serviceName}
                          </div>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Create Booking Dialog */}
        <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>New Appointment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={selectedDate ? format(selectedDate, "yyyy-MM-dd") : ""}
                    onChange={(e) => setSelectedDate(new Date(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input
                    type="time"
                    value={selectedHour}
                    onChange={(e) => setSelectedHour(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Customer</Label>
                <Select
                  value={selectedCustomer}
                  onValueChange={(v) => {
                    setSelectedCustomer(v);
                    setSelectedPet("");
                    fetchPetsForCustomer(v);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} {c.phone ? `· ${c.phone}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {pets.length > 0 && (
                <div className="space-y-2">
                  <Label>Pet</Label>
                  <Select value={selectedPet} onValueChange={setSelectedPet}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select pet (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {pets.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Service</Label>
                <Select value={selectedService} onValueChange={setSelectedService}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select service" />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} · {s.durationMinutes}min · €{(s.price / 100).toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={bookingStatus} onValueChange={setBookingStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleCreateBooking}
                disabled={!selectedCustomer || !selectedService || saving}
                className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white"
              >
                {saving ? "Creating..." : "Create Appointment"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Appointment Detail Dialog */}
        <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Appointment Details</DialogTitle>
            </DialogHeader>
            {selectedAppt && (
              <div className="space-y-4 pt-2">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-black/50">Customer</span>
                    <span className="font-medium">{selectedAppt.customerName}</span>
                  </div>
                  {selectedAppt.petName && (
                    <div className="flex justify-between">
                      <span className="text-black/50">Pet</span>
                      <span className="font-medium">{selectedAppt.petName}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-black/50">Service</span>
                    <span className="font-medium">{selectedAppt.serviceName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-black/50">Time</span>
                    <span className="font-medium">
                      {format(new Date(selectedAppt.startTime), "HH:mm")} –{" "}
                      {format(new Date(selectedAppt.endTime), "HH:mm")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-black/50">Status</span>
                    <Badge className={`${statusColor(selectedAppt.status)} border-0 text-xs`}>
                      {selectedAppt.status.replace("_", " ")}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusChange(selectedAppt.id, "confirmed")}
                    className="text-xs"
                  >
                    Confirm
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleStatusChange(selectedAppt.id, "completed")}
                    className="text-xs bg-[#0F766E] hover:bg-[#115E59] text-white"
                  >
                    Complete
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusChange(selectedAppt.id, "no_show")}
                    className="text-xs"
                  >
                    No Show
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeleteAppt(selectedAppt.id)}
                    className="text-xs text-black/50"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
