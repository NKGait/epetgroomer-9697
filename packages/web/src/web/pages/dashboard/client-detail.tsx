import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { api } from "@/lib/api";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowLeft, Plus, Pencil, Trash2, Dog, Calendar, Phone, Mail } from "lucide-react";
import { format } from "date-fns";

interface Customer {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
}

interface Pet {
  id: string;
  name: string;
  breed: string | null;
  weight: number | null;
  age: number | null;
  behaviorNotes: string | null;
}

interface AppointmentRecord {
  id: string;
  startTime: string;
  endTime: string;
  status: string;
  paymentStatus: string;
  serviceName: string;
  petId: string | null;
}

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [appts, setAppts] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Pet dialog
  const [petDialogOpen, setPetDialogOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [petName, setPetName] = useState("");
  const [petBreed, setPetBreed] = useState("");
  const [petWeight, setPetWeight] = useState("");
  const [petAge, setPetAge] = useState("");
  const [petNotes, setPetNotes] = useState("");
  const [petSaving, setPetSaving] = useState(false);

  // Edit customer dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  const fetchData = async () => {
    try {
      const res = await api.get<{ customer: Customer; pets: Pet[]; appointments: AppointmentRecord[] }>(
        `/customers/${id}`
      );
      setCustomer(res.customer);
      setPets(res.pets || []);
      setAppts(res.appointments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  const openPetCreate = () => {
    setEditingPet(null);
    setPetName("");
    setPetBreed("");
    setPetWeight("");
    setPetAge("");
    setPetNotes("");
    setPetDialogOpen(true);
  };

  const openPetEdit = (pet: Pet) => {
    setEditingPet(pet);
    setPetName(pet.name);
    setPetBreed(pet.breed || "");
    setPetWeight(pet.weight ? String(pet.weight) : "");
    setPetAge(pet.age ? String(pet.age) : "");
    setPetNotes(pet.behaviorNotes || "");
    setPetDialogOpen(true);
  };

  const handlePetSave = async () => {
    setPetSaving(true);
    try {
      const data = {
        customerId: id,
        name: petName,
        breed: petBreed || null,
        weight: petWeight ? parseFloat(petWeight) : null,
        age: petAge ? parseInt(petAge) : null,
        behaviorNotes: petNotes || null,
      };
      if (editingPet) {
        await api.put(`/pets/${editingPet.id}`, data);
      } else {
        await api.post("/pets", data);
      }
      setPetDialogOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setPetSaving(false);
    }
  };

  const handleDeletePet = async (petId: string) => {
    if (!confirm("Delete this pet?")) return;
    await api.delete(`/pets/${petId}`);
    fetchData();
  };

  const openEditCustomer = () => {
    if (!customer) return;
    setEditName(customer.name);
    setEditPhone(customer.phone || "");
    setEditEmail(customer.email || "");
    setEditNotes(customer.notes || "");
    setEditOpen(true);
  };

  const handleEditCustomer = async () => {
    setEditSaving(true);
    try {
      await api.put(`/customers/${id}`, {
        name: editName,
        phone: editPhone || null,
        email: editEmail || null,
        notes: editNotes || null,
      });
      setEditOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!confirm("Delete this client and all their data?")) return;
    await api.delete(`/customers/${id}`);
    navigate("/dashboard/clients");
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      confirmed: "bg-[#0F766E]/10 text-[#0F766E]",
      completed: "bg-black/5 text-black/70",
      pending: "bg-black/5 text-black/50",
      no_show: "bg-black/10 text-black/40",
      cancelled: "bg-black/5 text-black/30",
    };
    return colors[status] || "bg-black/5 text-black/50";
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <div className="h-8 w-48 bg-black/5 rounded animate-pulse" />
          <div className="h-32 bg-black/5 rounded-lg animate-pulse" />
        </div>
      </DashboardLayout>
    );
  }

  if (!customer) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-sm text-black/40">Client not found</p>
          <Button variant="outline" onClick={() => navigate("/dashboard/clients")} className="mt-4">
            Back to clients
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Back + Header */}
        <div>
          <button
            onClick={() => navigate("/dashboard/clients")}
            className="flex items-center gap-1.5 text-sm text-black/50 hover:text-black mb-3 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to clients
          </button>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#0F766E]/10 flex items-center justify-center">
                <span className="text-lg font-bold text-[#0F766E]">
                  {customer.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-xl font-bold">{customer.name}</h1>
                <div className="flex items-center gap-3 text-xs text-black/40 mt-0.5">
                  {customer.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {customer.phone}
                    </span>
                  )}
                  {customer.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {customer.email}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={openEditCustomer}>
                <Pencil className="w-3 h-3 mr-1" /> Edit
              </Button>
              <Button variant="outline" size="sm" onClick={handleDeleteCustomer} className="text-black/40">
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>

        {/* Notes */}
        {customer.notes && (
          <Card className="border border-black/10 shadow-none">
            <CardContent className="p-4">
              <p className="text-xs font-medium text-black/40 mb-1">Notes</p>
              <p className="text-sm text-black/70">{customer.notes}</p>
            </CardContent>
          </Card>
        )}

        {/* Pets */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Pets ({pets.length})</h2>
            <Button size="sm" variant="outline" onClick={openPetCreate}>
              <Plus className="w-3 h-3 mr-1" /> Add Pet
            </Button>
          </div>
          {pets.length === 0 ? (
            <Card className="border border-black/10 shadow-none">
              <CardContent className="py-8 text-center">
                <Dog className="w-8 h-8 text-black/15 mx-auto mb-2" />
                <p className="text-xs text-black/40">No pets added yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {pets.map((pet) => (
                <Card key={pet.id} className="border border-black/10 shadow-none">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold">{pet.name}</p>
                        <div className="text-xs text-black/50 space-y-0.5 mt-1">
                          {pet.breed && <p>Breed: {pet.breed}</p>}
                          {pet.weight && <p>Weight: {pet.weight}kg</p>}
                          {pet.age && <p>Age: {pet.age} years</p>}
                        </div>
                        {pet.behaviorNotes && (
                          <p className="text-xs text-black/40 mt-2 italic">
                            ⚠ {pet.behaviorNotes}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => openPetEdit(pet)}
                          className="p-1.5 rounded hover:bg-black/5 text-black/30 hover:text-black"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDeletePet(pet.id)}
                          className="p-1.5 rounded hover:bg-black/5 text-black/30 hover:text-black"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Appointment History */}
        <div>
          <h2 className="text-sm font-semibold mb-3">
            Appointment History ({appts.length})
          </h2>
          {appts.length === 0 ? (
            <Card className="border border-black/10 shadow-none">
              <CardContent className="py-8 text-center">
                <Calendar className="w-8 h-8 text-black/15 mx-auto mb-2" />
                <p className="text-xs text-black/40">No appointments yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-1">
              {appts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-black/[0.02]"
                >
                  <div className="min-w-[72px]">
                    <p className="text-xs font-medium">
                      {format(new Date(a.startTime), "MMM d")}
                    </p>
                    <p className="text-[10px] text-black/40">
                      {format(new Date(a.startTime), "HH:mm")}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{a.serviceName}</p>
                  </div>
                  <Badge className={`${statusBadge(a.status)} border-0 text-[10px]`}>
                    {a.status.replace("_", " ")}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pet Dialog */}
        <Dialog open={petDialogOpen} onOpenChange={setPetDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingPet ? "Edit Pet" : "Add Pet"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input value={petName} onChange={(e) => setPetName(e.target.value)} placeholder="Buddy" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label>Breed</Label>
                  <Input value={petBreed} onChange={(e) => setPetBreed(e.target.value)} placeholder="Golden..." />
                </div>
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input type="number" value={petWeight} onChange={(e) => setPetWeight(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Age (yr)</Label>
                  <Input type="number" value={petAge} onChange={(e) => setPetAge(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Behavior notes</Label>
                <Textarea
                  value={petNotes}
                  onChange={(e) => setPetNotes(e.target.value)}
                  placeholder="Nervous, bites, special care..."
                  rows={2}
                />
              </div>
              <Button
                onClick={handlePetSave}
                disabled={!petName || petSaving}
                className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white"
              >
                {petSaving ? "Saving..." : editingPet ? "Update Pet" : "Add Pet"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Customer Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Client</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={3} />
              </div>
              <Button
                onClick={handleEditCustomer}
                disabled={!editName || editSaving}
                className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white"
              >
                {editSaving ? "Saving..." : "Update Client"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
