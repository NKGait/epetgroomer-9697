import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Search, Users, Phone, Mail, ChevronRight } from "lucide-react";

interface Customer {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
  createdAt: string;
}

export default function ClientsPage() {
  const [, navigate] = useLocation();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);

  // Form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchCustomers = async () => {
    try {
      const res = await api.get<{ customers: Customer[] }>(
        `/customers${search ? `?search=${encodeURIComponent(search)}` : ""}`
      );
      setCustomers(res.customers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const resetForm = () => {
    setName("");
    setPhone("");
    setEmail("");
    setNotes("");
    setEditing(null);
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setName(customer.name);
    setPhone(customer.phone || "");
    setEmail(customer.email || "");
    setNotes(customer.notes || "");
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = { name, phone: phone || null, email: email || null, notes: notes || null };
      if (editing) {
        await api.put(`/customers/${editing.id}`, data);
      } else {
        await api.post("/customers", data);
      }
      setDialogOpen(false);
      resetForm();
      fetchCustomers();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Clients</h1>
            <p className="text-sm text-black/50 mt-0.5">
              {customers.length} client{customers.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button onClick={openCreate} className="bg-[#0F766E] hover:bg-[#115E59] text-white">
            <Plus className="w-4 h-4 mr-2" /> Add Client
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <Input
            placeholder="Search by name, phone, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-black/5 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <Card className="border border-black/10 shadow-none">
            <CardContent className="py-12 text-center">
              <Users className="w-10 h-10 text-black/15 mx-auto mb-3" />
              <p className="text-sm text-black/40 mb-4">
                {search ? "No clients match your search" : "No clients yet"}
              </p>
              {!search && (
                <Button onClick={openCreate} className="bg-[#0F766E] hover:bg-[#115E59] text-white">
                  <Plus className="w-4 h-4 mr-2" /> Add your first client
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-1">
            {customers.map((customer) => (
              <div
                key={customer.id}
                onClick={() => navigate(`/dashboard/clients/${customer.id}`)}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-black/[0.03] transition-colors cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-full bg-[#0F766E]/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-[#0F766E]">
                    {customer.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{customer.name}</p>
                  <div className="flex items-center gap-3 text-xs text-black/40">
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
                <ChevronRight className="w-4 h-4 text-black/20 group-hover:text-black/40 transition-colors" />
              </div>
            ))}
          </div>
        )}

        {/* Create / Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Client" : "Add Client"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input
                    placeholder="+30 69..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    placeholder="john@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  placeholder="Special instructions, preferences..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
              <Button
                onClick={handleSave}
                disabled={!name || saving}
                className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white"
              >
                {saving ? "Saving..." : editing ? "Update Client" : "Add Client"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
