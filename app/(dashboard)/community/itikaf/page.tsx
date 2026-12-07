"use client";

import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { Download, MoonStar, Search } from "lucide-react";
import { toast } from "sonner";
import PermissionGuard from "@/components/auth/PermissionGuard";
import { deleteItikafRegistration, getItikafRegistrations, ItikafRegistration, updateItikafRegistration } from "@/lib/services/itikaf";
import { ItikafTable } from "@/components/itikaf/ItikafTable";
import { ItikafDetailModal } from "@/components/itikaf/ItikafDetailModal";

export default function ItikafAdminPage() {
  const [rows, setRows] = useState<ItikafRegistration[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<ItikafRegistration | null>(null);

  const load = async () => { try { setRows(await getItikafRegistrations()); } catch { toast.error("Failed to load Itikaf registrations"); } };
  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => rows.filter((r) => (!statusFilter || r.status === statusFilter) && (!search || [r.full_name, r.id_number, r.phone_number, r.registration_code, r.residential_area].some((v) => (v || "").toLowerCase().includes(search.toLowerCase())))), [rows, search, statusFilter]);
  const counts = useMemo(() => ({ total: rows.length, approved: rows.filter((r) => r.status === "Approved").length, pending: rows.filter((r) => r.status === "Pending").length, checkedIn: rows.filter((r) => r.status === "Checked-In").length }), [rows]);

  const handleSave = async (id: number, status: string, admin_notes: string) => {
    const updated = await updateItikafRegistration(id, { status, admin_notes });
    setRows((p) => p.map((r) => (r.id === id ? updated : r)));
    toast.success(`Updated status to ${status}`);
  };

  const handleDelete = async (r: ItikafRegistration) => {
    if (!confirm(`Delete Itikaf registration for ${r.full_name}?`)) return;
    await deleteItikafRegistration(r.id);
    setRows((p) => p.filter((x) => x.id !== r.id));
    toast.success("Registration deleted");
  };

  const handleExport = () => {
    const data = filtered.map((r, i) => ({
      "#": i + 1, Code: r.registration_code, Season: r.season_label, "Full Name": r.full_name,
      "ID No": r.id_number, Phone: r.phone_number, "Next of Kin": r.next_of_kin_name,
      "NOK Phone": r.next_of_kin_phone, "Residential Area": r.residential_area,
      "Medical Condition": r.medical_condition, Status: r.status, Notes: r.admin_notes || "",
      "Passport Photo": r.passport_photo_url, "ID Document": r.id_document_url,
    }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), "Itikaf 1447-2026");
    XLSX.writeFile(wb, `itikaf_connect_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <PermissionGuard permission="events.manage" fallbackTitle="Itikaf Connect Restricted" fallbackDescription="You need events management permissions to review Itikaf registrations.">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-900 to-teal-700 flex items-center justify-center shadow-md"><MoonStar className="w-5 h-5 text-teal-200" /></div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Itikaf Connect • 1447/2026</h1>
              <p className="text-xs text-gray-500">Review applicants, verify IDs & passport photos, and approve digital passes</p>
            </div>
          </div>
          <button onClick={handleExport} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f172a] text-white text-xs font-semibold hover:bg-slate-800 shadow-sm">
            <Download className="w-4 h-4" /> Export Excel ({filtered.length})
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[["Total Applicants", counts.total, "text-gray-900"], ["Pending Review", counts.pending, "text-amber-600"], ["Approved", counts.approved, "text-emerald-600"], ["Checked-In", counts.checkedIn, "text-teal-700"]].map(([lbl, val, cls]) => (
            <div key={String(lbl)} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
              <div className="text-[11px] font-bold uppercase text-gray-400">{lbl}</div>
              <div className={`text-2xl font-extrabold mt-1 ${cls}`}>{val}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, ID no, phone, pass code, or area..." className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-xl" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 text-xs font-semibold bg-white border border-gray-200 rounded-xl">
            <option value="">All Statuses</option>
            {["Pending", "Approved", "Checked-In", "Rejected"].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <ItikafTable rows={filtered} onInspect={setSelected} onQuickApprove={(r) => handleSave(r.id, "Approved", r.admin_notes || "")} onDelete={handleDelete} />
        <ItikafDetailModal reg={selected} onClose={() => setSelected(null)} onSave={handleSave} />
      </div>
    </PermissionGuard>
  );
}
