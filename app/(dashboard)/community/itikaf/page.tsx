"use client";

import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { Archive, CalendarPlus, CreditCard, Download, Lock, LockOpen, MoonStar, QrCode } from "lucide-react";
import { toast } from "sonner";
import PermissionGuard from "@/components/auth/PermissionGuard";
import { deleteItikafRegistration, getItikafRegistrations, getItikafSeasons, ItikafRegistration, ItikafSeason, updateItikafRegistration, updateItikafSeason } from "@/lib/services/itikaf";
import { ItikafTable, ItikafSortKey } from "@/components/itikaf/ItikafTable";
import { ItikafDetailModal } from "@/components/itikaf/ItikafDetailModal";
import { ItikafToolbar, ItikafFilterState, EMPTY_ITIKAF_FILTERS } from "@/components/itikaf/ItikafToolbar";
import { ItikafBulkProgressModal } from "@/components/itikaf/ItikafBulkProgressModal";
import { ItikafSeasonModal } from "@/components/itikaf/ItikafSeasonModal";
import { ItikafQrPosterModal } from "@/components/itikaf/ItikafQrPosterModal";
import { downloadItikafDossierPdf } from "@/lib/itikaf-dossier-pdf";
import { downloadItikafCardPdf } from "@/lib/itikaf-card-pdf";
import { BulkZipProgress, downloadBulkApprovedZip, downloadBulkCardsZip } from "@/lib/itikaf-zip-export";

export default function ItikafAdminPage() {
  const [rows, setRows] = useState<ItikafRegistration[]>([]);
  const [seasons, setSeasons] = useState<ItikafSeason[]>([]);
  const [activeSeason, setActiveSeason] = useState<string>("");
  const [seasonModalOpen, setSeasonModalOpen] = useState(false);
  const [qrPosterOpen, setQrPosterOpen] = useState(false);
  const [filters, setFilters] = useState<ItikafFilterState>(EMPTY_ITIKAF_FILTERS);
  const [sortKey, setSortKey] = useState<ItikafSortKey>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<ItikafRegistration | null>(null);
  const [zipProgress, setZipProgress] = useState<BulkZipProgress | null>(null);

  useEffect(() => {
    getItikafRegistrations().then(setRows).catch(() => toast.error("Failed to load Itikaf registrations"));
    getItikafSeasons().then((s) => { setSeasons(s); if (s.length) setActiveSeason(s[0].season_label); }).catch(() => {});
  }, []);

  const seasonRows = useMemo(() => activeSeason ? rows.filter((r) => r.season_label === activeSeason) : rows, [rows, activeSeason]);
  const areas = useMemo(() => Array.from(new Set(seasonRows.map((r) => r.residential_area).filter(Boolean))).sort(), [seasonRows]);

  const filtered = useMemo(() => {
    const list = seasonRows.filter((r) => {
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
  }, [seasonRows, filters, sortKey, sortDir]);

  const eligibleApproved = useMemo(() => filtered.filter((r) => r.status === "Approved" || r.status === "Checked-In"), [filtered]);
  const zipTargets = useMemo(() => selectedIds.size > 0 ? eligibleApproved.filter((r) => selectedIds.has(r.id)) : eligibleApproved, [eligibleApproved, selectedIds]);
  const counts = useMemo(() => ({ total: seasonRows.length, approved: seasonRows.filter((r) => r.status === "Approved").length, pending: seasonRows.filter((r) => r.status === "Pending").length, checkedIn: seasonRows.filter((r) => r.status === "Checked-In").length }), [seasonRows]);

  const activeSeasonObj = useMemo(() => seasons.find((s) => s.season_label === activeSeason) || null, [seasons, activeSeason]);
  const handleToggleSeasonOpen = async () => { if (!activeSeasonObj) return; const u = await updateItikafSeason(activeSeasonObj.id, { is_open: !activeSeasonObj.is_open }); setSeasons((p) => p.map((s) => (s.id === u.id ? u : s))); toast.success(`${u.season_label} registration ${u.is_open ? "reopened" : "closed"}`); };
  const handleSort = (k: ItikafSortKey) => { if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc")); else { setSortKey(k); setSortDir(k === "created_at" ? "desc" : "asc"); } };
  const handleSave = async (id: number, status: string, admin_notes: string) => { const u = await updateItikafRegistration(id, { status, admin_notes }); setRows((p) => p.map((r) => (r.id === id ? u : r))); toast.success(`Status updated to ${status}`); };
  const handleDelete = async (r: ItikafRegistration) => { if (!confirm(`Delete registration for ${r.full_name}?`)) return; await deleteItikafRegistration(r.id); setRows((p) => p.filter((x) => x.id !== r.id)); toast.success("Registration deleted"); };
  const handleBulkZip = async (cardsOnly = false) => { if (!zipTargets.length) { toast.error("No Approved applicants to package."); return; } try { await (cardsOnly ? downloadBulkCardsZip : downloadBulkApprovedZip)(zipTargets, setZipProgress); toast.success(`Downloaded ${cardsOnly ? "Print Cards" : "Dossiers"} ZIP for ${zipTargets.length} participant(s)`); } catch { toast.error("Failed to generate ZIP"); } finally { setTimeout(() => setZipProgress(null), 500); } };
  const handleExportExcel = () => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(filtered.map((r, i) => ({ "#": i + 1, Season: r.season_label, Code: r.registration_code, "Full Name": r.full_name, "ID No": r.id_number, Phone: r.phone_number, Area: r.residential_area, "Next of Kin": r.next_of_kin_name, "NOK Phone": r.next_of_kin_phone, Medical: r.medical_condition, Status: r.status }))), "Itikaf"); XLSX.writeFile(wb, `itikaf_${(activeSeason || "all").replace(/\//g, "-")}.xlsx`); };

  return (
    <PermissionGuard permission="events.manage" fallbackTitle="Itikaf Connect Restricted" fallbackDescription="You need events management permissions to review Itikaf registrations.">
      <div className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#062E2B] to-teal-700 flex items-center justify-center shadow-md"><MoonStar className="w-5 h-5 text-[#FDE68A]" /></div>
            <div><h1 className="text-2xl font-bold text-gray-900">Itikaf Connect {activeSeason ? `• ${activeSeason}` : "• All Years"}</h1><p className="text-xs text-gray-500">Executive dossiers, QR-verified print cards & multi-year seasons</p></div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select value={activeSeason} onChange={(e) => { setActiveSeason(e.target.value); setSelectedIds(new Set()); }} className="px-3 py-2.5 text-xs font-bold bg-white border border-gray-200 rounded-xl">
              <option value="">All Years ({rows.length})</option>
              {seasons.map((s) => <option key={s.id} value={s.season_label}>{s.season_label} {s.is_open ? "• Open" : "• Closed"}</option>)}
            </select>
            {activeSeasonObj && (
              <button onClick={handleToggleSeasonOpen} className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold ${activeSeasonObj.is_open ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100" : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"}`}>
                {activeSeasonObj.is_open ? <><Lock className="w-3.5 h-3.5" /> Close Season</> : <><LockOpen className="w-3.5 h-3.5" /> Reopen Season</>}
              </button>
            )}
            <button onClick={() => setSeasonModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100">
              <CalendarPlus className="w-4 h-4" /> New / Manage Year
            </button>
            <button onClick={() => setQrPosterOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-bold hover:bg-teal-100">
              <QrCode className="w-4 h-4" /> Form QR Poster
            </button>
            <button onClick={() => handleBulkZip(true)} disabled={zipTargets.length === 0} className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#C99335] text-[#062E2B] text-xs font-extrabold shadow-sm hover:opacity-95 disabled:opacity-40">
              <CreditCard className="w-4 h-4" /> Bulk Cards ZIP ({zipTargets.length})
            </button>
            <button onClick={() => handleBulkZip(false)} disabled={zipTargets.length === 0} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#062E2B] to-teal-800 text-white text-xs font-bold shadow-sm disabled:opacity-40">
              <Archive className="w-4 h-4 text-[#FDE68A]" /> Approved ZIP ({zipTargets.length})
            </button>
            <button onClick={handleExportExcel} className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50">
              <Download className="w-4 h-4" /> Excel ({filtered.length})
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[["Total Applicants", counts.total, "text-gray-900"], ["Pending Review", counts.pending, "text-amber-600"], ["Approved", counts.approved, "text-emerald-600"], ["Checked-In", counts.checkedIn, "text-teal-700"]].map(([lbl, val, cls]) => (
            <div key={String(lbl)} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm"><div className="text-[11px] font-bold uppercase text-gray-400">{lbl}</div><div className={`text-2xl font-extrabold mt-1 ${cls}`}>{val}</div></div>
          ))}
        </div>
        <ItikafToolbar filters={filters} onChange={setFilters} areas={areas} shownCount={filtered.length} totalCount={seasonRows.length} />
        <ItikafTable rows={filtered} selectedIds={selectedIds} sortKey={sortKey} sortDir={sortDir} onSort={handleSort} onToggleSelect={(id) => setSelectedIds((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; })} onToggleAllApproved={() => setSelectedIds((p) => eligibleApproved.every((r) => p.has(r.id)) ? new Set() : new Set(eligibleApproved.map((r) => r.id)))} onInspect={setSelected} onDownloadDossier={(r) => downloadItikafDossierPdf(r)} onDownloadCard={(r) => downloadItikafCardPdf(r)} onQuickApprove={(r) => handleSave(r.id, "Approved", r.admin_notes || "")} onDelete={handleDelete} />
        <ItikafDetailModal reg={selected} onClose={() => setSelected(null)} onSave={handleSave} />
        <ItikafSeasonModal open={seasonModalOpen} seasons={seasons} onClose={() => setSeasonModalOpen(false)} onUpdated={setSeasons} />
        <ItikafQrPosterModal open={qrPosterOpen} seasonLabel={activeSeason || (seasons[0]?.season_label ?? "1447/2026")} onClose={() => setQrPosterOpen(false)} />
        <ItikafBulkProgressModal progress={zipProgress} />
      </div>
    </PermissionGuard>
  );
}
