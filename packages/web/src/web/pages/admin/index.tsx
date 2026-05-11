import { useState, useEffect, useRef } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Users, Calendar, TrendingUp, BarChart3, Upload, FileJson } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface Stats {
  totalGroomers: number;
  activeGroomers: number;
  totalAppointments: number;
  totalUsers: number;
  mrr: number;
}

function parseCSV(text: string): object[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  return lines.slice(1).map((line) => {
    // Simple CSV parse respecting quoted fields
    const cols: string[] = [];
    let inQuote = false;
    let cur = "";
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') { inQuote = !inQuote; continue; }
      if (ch === "," && !inQuote) { cols.push(cur); cur = ""; continue; }
      cur += ch;
    }
    cols.push(cur);
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h] = (cols[i] || "").trim(); });
    return obj;
  });
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [jsonInput, setJsonInput] = useState("");
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number; errors: string[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/admin/stats", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setStats(d.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const data = parseCSV(text);
        setJsonInput(JSON.stringify(data, null, 2));
      } catch {
        alert("Σφάλμα ανάγνωσης CSV");
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    setImporting(true);
    setImportResult(null);
    try {
      const data = JSON.parse(jsonInput);
      const res = await fetch("/api/admin/import-groomers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      const result = await res.json();
      setImportResult(result);
    } catch (e: any) {
      setImportResult({ imported: 0, skipped: 0, errors: [e.message] });
    } finally {
      setImporting(false);
    }
  };

  const cards = stats
    ? [
        { label: "Total Groomers", value: stats.totalGroomers, icon: Users, color: "text-[#0F766E]" },
        { label: "Active Groomers", value: stats.activeGroomers, icon: Users, color: "text-[#0F766E]" },
        { label: "Total Bookings", value: stats.totalAppointments, icon: Calendar, color: "text-[#0F766E]" },
        { label: "Est. MRR", value: `€${stats.mrr}`, icon: TrendingUp, color: "text-[#0F766E]" },
        { label: "Total Users", value: stats.totalUsers, icon: BarChart3, color: "text-[#0F766E]" },
      ]
    : [];

  return (
    <AdminLayout>
      <h1 className="text-xl font-bold tracking-tight mb-1">Admin Dashboard</h1>
      <p className="text-sm text-black/40 mb-6">Platform overview</p>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="border border-black/10 rounded-lg p-5 animate-pulse">
              <div className="h-3 bg-black/5 rounded w-1/2 mb-3" />
              <div className="h-6 bg-black/5 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((c, i) => (
            <div key={i} className="border border-black/10 rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-black/40 font-medium">{c.label}</span>
                <c.icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <span className="text-2xl font-bold tracking-tight">{c.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Import Groomers */}
      <div className="mt-10">
        <h2 className="text-base font-bold tracking-tight mb-1">Εισαγωγή Groomers</h2>
        <p className="text-xs text-black/40 mb-4">
          Εισάγετε groomers μαζικά από CSV ή JSON. Τα διπλότυπα (ίδιο place_id) ενημερώνονται αυτόματα.
        </p>

        {/* CSV Upload */}
        <div className="flex items-center gap-3 mb-3">
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleCSVUpload}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
            className="border-black/10 text-xs gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            Ανέβασμα CSV
          </Button>
          <span className="text-xs text-black/40">ή επικολλήστε JSON παρακάτω</span>
        </div>

        <Textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder='[{"name":"Groomer Name","full_address":"...","rating":"4.5","reviews":"120","place_id":"ChIJ...","photos":"url1,url2"}]'
          rows={8}
          className="font-mono text-xs border-black/10 mb-3"
        />

        <div className="flex items-center gap-3">
          <Button
            onClick={handleImport}
            disabled={importing || !jsonInput.trim()}
            className="bg-[#0F766E] hover:bg-[#115E59] text-white text-sm gap-1.5"
          >
            <FileJson className="w-4 h-4" />
            {importing ? "Εισαγωγή..." : "Εισαγωγή"}
          </Button>

          {importResult && (
            <div className={`text-sm ${importResult.errors.length > 0 ? "text-red-600" : "text-[#0F766E]"}`}>
              {importResult.errors.length === 0 ? (
                <>Εισήχθησαν <strong>{importResult.imported}</strong> groomers, παραλείφθηκαν <strong>{importResult.skipped}</strong> διπλότυπα</>
              ) : (
                <>
                  {importResult.imported > 0 && <>Εισήχθησαν {importResult.imported}, παραλείφθηκαν {importResult.skipped}. </>}
                  Σφάλματα: {importResult.errors.slice(0, 3).join(" | ")}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
