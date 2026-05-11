import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Scissors, Clock, Euro } from "lucide-react";

interface Service {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  bufferTimeMinutes: number;
  price: number;
  petSizeCategory: string;
  isActive: boolean;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("60");
  const [bufferTime, setBufferTime] = useState("0");
  const [price, setPrice] = useState("");
  const [petSize, setPetSize] = useState("all");
  const [saving, setSaving] = useState(false);

  const fetchServices = async () => {
    try {
      const res = await api.get<{ services: Service[] }>("/services");
      setServices(res.services || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setDuration("60");
    setBufferTime("0");
    setPrice("");
    setPetSize("all");
    setEditing(null);
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditing(service);
    setName(service.name);
    setDescription(service.description || "");
    setDuration(String(service.durationMinutes));
    setBufferTime(String(service.bufferTimeMinutes || 0));
    setPrice(String(service.price / 100));
    setPetSize(service.petSizeCategory);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = {
        name,
        description: description || null,
        durationMinutes: parseInt(duration),
        bufferTimeMinutes: parseInt(bufferTime) || 0,
        price: Math.round(parseFloat(price) * 100),
        petSizeCategory: petSize,
      };

      if (editing) {
        await api.put(`/services/${editing.id}`, data);
      } else {
        await api.post("/services", data);
      }
      setDialogOpen(false);
      resetForm();
      fetchServices();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    try {
      await api.delete(`/services/${id}`);
      fetchServices();
    } catch (err) {
      console.error(err);
    }
  };

  const petSizeLabel = (size: string) => {
    switch (size) {
      case "small": return "Small";
      case "medium": return "Medium";
      case "large": return "Large";
      default: return "All sizes";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Services</h1>
            <p className="text-sm text-black/50 mt-0.5">Manage your grooming services</p>
          </div>
          <Button onClick={openCreate} className="bg-[#0F766E] hover:bg-[#115E59] text-white">
            <Plus className="w-4 h-4 mr-2" /> Add Service
          </Button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-black/5 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <Card className="border border-black/10 shadow-none">
            <CardContent className="py-12 text-center">
              <Scissors className="w-10 h-10 text-black/15 mx-auto mb-3" />
              <p className="text-sm text-black/40 mb-4">No services yet</p>
              <Button onClick={openCreate} className="bg-[#0F766E] hover:bg-[#115E59] text-white">
                <Plus className="w-4 h-4 mr-2" /> Add your first service
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {services.map((service) => (
              <Card key={service.id} className="border border-black/10 shadow-none">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{service.name}</h3>
                        <Badge variant="secondary" className="text-[10px] bg-black/5 text-black/60 border-0">
                          {petSizeLabel(service.petSizeCategory)}
                        </Badge>
                      </div>
                      {service.description && (
                        <p className="text-xs text-black/50 mb-2">{service.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-black/50">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {service.durationMinutes} min
                          {service.bufferTimeMinutes > 0 && <span className="text-black/30">(+{service.bufferTimeMinutes} buffer)</span>}
                        </span>
                        <span className="flex items-center gap-1">
                          <Euro className="w-3 h-3" /> {(service.price / 100).toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(service)}
                        className="p-2 rounded-md hover:bg-black/5 text-black/40 hover:text-black transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(service.id)}
                        className="p-2 rounded-md hover:bg-black/5 text-black/40 hover:text-black transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Create / Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Service" : "Add Service"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Service name</Label>
                <Input
                  placeholder="Full Grooming"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Bath, haircut, nail trim..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label>Duration (min)</Label>
                  <Input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Buffer (min)</Label>
                  <Input
                    type="number"
                    value={bufferTime}
                    onChange={(e) => setBufferTime(e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Price (€)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="30.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
              </div>
              <p className="text-[10px] text-black/30 -mt-2">Buffer time is added after each appointment for cleanup.</p>
              <div className="space-y-2">
                <Label>Pet size</Label>
                <div className="flex gap-2">
                  {["all", "small", "medium", "large"].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setPetSize(size)}
                      className={`px-3 py-1.5 rounded-md text-sm capitalize transition-colors ${
                        petSize === size
                          ? "bg-[#0F766E] text-white"
                          : "bg-black/5 text-black/70 hover:bg-black/10"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <Button
                onClick={handleSave}
                disabled={!name || !price || saving}
                className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white"
              >
                {saving ? "Saving..." : editing ? "Update Service" : "Add Service"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
