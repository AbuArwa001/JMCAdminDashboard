"use client";

import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { Archive, Download, MoonStar } from "lucide-react";
import { toast } from "sonner";
import PermissionGuard from "@/components/auth/PermissionGuard";
import { deleteItikafRegistration, getItikafRegistrations, ItikafRegistration, updateItikafRegistration } from "@/lib/services/itikaf";
import { ItikafTable, ItikafSortKey } from "@/components/itikaf/ItikafTable";
import { ItikafDetailModal } from "@/components/itikaf/ItikafDetailModal";
import { ItikafToolbar, ItikafFilterState, EMPTY_ITIKAF_FILTERS } from "@/components/itikaf/ItikafToolbar";
import { ItikafBulkProgressModal } from "@/components/itikaf/ItikafBulkProgressModal";
import { downloadItikafDossierPdf } from "@/lib/itikaf-dossier-pdf";
import { downloadItikafCardPdf } from "@/lib/itikaf-card-pdf";
import { BulkZipProgress, downloadBulkApprovedZip } from "@/lib/itikaf-zip-export";

export default function ItikafAdminPage() {
  const [rows, setRows] = useState<ItikafRegistration[]>([]);
  const [filters, setFilters] = useState<ItikafFilterState>(EMPTY_ITIKAF_FILTERS);
  const [sortKey, setSortKey] = useState<ItikafSortKey>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<ItikafRegistration | null>(null);
  const [zipProgress, setZipProgress] = useState<BulkZipProgress | null>(null);

  useEffect(() => { getItikafRegistrations().then(setRows).catch(() => toast.error("Failed to load Itikaf registrations")); }, []);

  const areas = useMemo(() => Array.from(new Set(rows.map((r) => r.residential_area).filter(Boolean))).sort(), [rows]);

  const filtered = useMemo(() => {
    const list = rows.filter((r) => {
      if (filters.applicant && !`${r.full_name} ${r.next_of_kin_name}`.toLowerCase().includes(filters.applicant.toLowerCase())) return false;
      if (filters.code && !r.registration_code.toLowerCase().includes(filters.code.toLowerCase())) return false;
      if (filters.idOrPhone && !`${r.id_number} ${r.phone_number}`.toLowerCase().includes(filters.idOrPhone.toLowerCase())) return false;
      if (filters.area && r.residential_area !== filters.area) return false;
      if (filters.medical && !(r.medical_condition || "").toLowerCase().includes(filters.medical.toLowerCase())) return false;
      if (filters.status && r.status !== filters.status) return false;
      const day = r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : "";
      return (!filters.dateFrom || day >= filters.dateFrom) && (!filters.dateTo || day <= filters.dateTo);
    });
    return [...list].sort((a, b) => {
      const m = sortDir === "asc" ? 1 : -1;
      if (sortKey === "created_at") return (new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) * m;
      return String(a[sortKey] || "").localeCompare(String(b[sortKey] || "")) * m;
    });
  }, [rows, filters, sortKey, sortDir]);

  const eligibleApproved = useMemo(() => filtered.filter((r) => r.status === "Approved" || r.status === "Checked-In"), [filtered]);
  const zipTargets = useMemo(() => selectedIds.size > 0 ? eligibleApproved.filter((r) => selectedIds.has(r.id)) : eligibleApproved, [eligibleApproved, selectedIds]);
  const counts = useMemo(() => ({ total: rows.length, approved: rows.filter((r) => r.status === "Approved").length, pending: rows.filter((r) => r.status === "Pending").length, checkedIn: rows.filter((r) => r.status === "Checked-In").length }), [rows]);

  const handleSort = (k: ItikafSortKey) => { if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc")); else { setSortKey(k); setSortDir(k === "created_at" ? "desc" : "asc"); } };
  const handleSave = async (id: number, status: string, admin_notes: string) => { const u = await updateItikafRegistration(id, { status, admin_notes }); setRows((p) => p.map((r) => (r.id === id ? u : r))); toast.success(`Status updated to ${status}`); };
  const handleDelete = async (r: ItikafRegistration) => { if (!confirm(`Delete registration for ${r.full_name}?`)) return; await deleteItikafRegistration(r.id); setRows((p) => p.filter((x) => x.id !== r.id)); toast.success("Registration deleted"); };

  const handleBulkZip = async () => {
    if (!zipTargets.length) { toast.error("No Approved applicants to package."); return; }
    try { await downloadBulkApprovedZip(zipTargets, setZipProgress); toast.success(`Downloaded ZIP for ${zipTargets.length} approved participant(s)`); }
    catch { toast.error("Failed to generate ZIP archive"); }
    finally { setTimeout(() => setZipProgress(null), 500); }
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(filtered.map((r, i) => ({ "#": i + 1, Code: r.registration_code, "Full Name": r.full_name, "ID No": r.id_number, Phone: r.phone_number, Area: r.residential_area, "Next of Kin": r.next_of_kin_name, "NOK Phone": r.next_of_kin_phone, Medical: r.medical_condition, Status: r.status }))), "Itikaf 1447-2026");
    XLSX.writeFile(wb, `itikaf_connect_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <PermissionGuard permission="events.manage" fallbackTitle="Itikaf Connect Restricted" fallbackDescription="You need events management permissions to review Itikaf registrations.">
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#062E2B] to-teal-700 flex items-center justify-center shadow-md"><MoonStar className="w-5 h-5 text-[#FDE68A]" /></div>
            <div><h1 className="text-2xl font-bold text-gray-900">Itikaf Connect • 1447/2026</h1><p className="text-xs text-gray-500">Executive dossiers, QR-verified print cards & bulk ZIP packager</p></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleBulkZip} disabled={zipTargets.length === 0} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#062E2B] to-teal-800 text-white text-xs font-bold shadow-sm hover:opacity-95 disabled:opacity-40">
              <Archive className="w-4 h-4 text-[#FDE68A]" /> Download Approved ZIP ({zipTargets.length})
            </button>
            <button onClick={handleExportExcel} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50">
              <Download className="w-4 h-4" /> Excel ({filtered.length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[["Total Applicants", counts.total, "text-gray-900"], ["Pending Review", counts.pending, "text-amber-600"], ["Approved", counts.approved, "text-emerald-600"], ["Checked-In", counts.checkedIn, "text-teal-700"]].map(([lbl, val, cls]) => (
            <div key={String(lbl)} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm"><div className="text-[11px] font-bold uppercase text-gray-400">{lbl}</div><div className={`text-2xl font-extrabold mt-1 ${cls}`}>{val}</div></div>
          ))}
        </div>

        <ItikafToolbar filters={filters} onChange={setFilters} areas={areas} shownCount={filtered.length} totalCount={rows.length} />
        <ItikafTable
          rows={filtered} selectedIds={selectedIds} sortKey={sortKey} sortDir={sortDir} onSort={handleSort}
          onToggleSelect={(id) => setSelectedIds((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; })}
          onToggleAllApproved={() => setSelectedIds((p) => eligibleApproved.every((r) => p.has(r.id)) ? new Set() : new Set(eligibleApproved.map((r) => r.id)))}
          onInspect={setSelected} onDownloadDossier={(r) => downloadItikafDossierPdf(r)} onDownloadCard={(r) => downloadItikafCardPdf(r)}
          onQuickApprove={(r) => handleSave(r.id, "Approved", r.admin_notes || "")} onDelete={handleDelete}
        />
        <ItikafDetailModal reg={selected} onClose={() => setSelected(null)} onSave={handleSave} />
        <ItikafBulkProgressModal progress={zipProgress} />
      </div>
    </PermissionGuard>
  );
}
