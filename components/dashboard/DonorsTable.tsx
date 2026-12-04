"use client";

import { useMemo, useState } from "react";
import { Donation } from "@/lib/data";
import { Download, Crown, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { useRBAC } from "@/hooks/useRBAC";
import { useDonorsTable } from "@/hooks/use-donors-table";
import { DonorsTableRow } from "./DonorsTableRow";
import { DonorsTableEditModal } from "./DonorsTableEditModal";
import { DonorsTableDeleteModal } from "./DonorsTableDeleteModal";
import { DonorsTableToolbar, DonorsFilterState, EMPTY_DONORS_FILTER } from "./DonorsTableToolbar";
import { DonorsExportModal } from "./DonorsExportModal";

type SortKey = "donorName" | "amount" | "paymentMethod" | "date" | "status";
interface DonorsTableProps {
  donations: Donation[]; driveTitle: string; driveTarget?: number;
  onDonationDeleted?: (id: string) => void; onDonationUpdated?: (updated: Donation) => void;
}

export default function DonorsTable({ donations: initialDonations, driveTitle, driveTarget = 0, onDonationDeleted, onDonationUpdated }: DonorsTableProps) {
  const { isSuperAdmin, hasPermission } = useRBAC();
  const canDelete = isSuperAdmin || hasPermission("donations.delete");
  const canManage = isSuperAdmin || hasPermission("donations.manage");
  const [filters, setFilters] = useState<DonorsFilterState>(EMPTY_DONORS_FILTER);
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [exportOpen, setExportOpen] = useState(false);

  const {
    donations, processingId, manageDonation, deleteDonation, isSaving, isDeleting, formData,
    setFormData, setManageDonation, setDeleteDonation, handleComplete, handleSave, handleDelete, openManage,
  } = useDonorsTable(initialDonations, onDonationUpdated, onDonationDeleted);

  const methods = useMemo(() => Array.from(new Set(donations.map((d) => d.paymentMethod || "Unknown"))).sort(), [donations]);
  const statuses = useMemo(() => Array.from(new Set(donations.map((d) => d.status || "Pending"))).sort(), [donations]);

  const processed = useMemo(() => {
    const min = filters.minAmount !== "" ? Number(filters.minAmount) : null;
    const max = filters.maxAmount !== "" ? Number(filters.maxAmount) : null;
    const list = donations.filter((d) => {
      if (filters.donor && !(d.donorName || "").toLowerCase().includes(filters.donor.toLowerCase())) return false;
      const amt = Number(d.amount) || 0;
      if ((min !== null && amt < min) || (max !== null && amt > max)) return false;
      if ((filters.method && (d.paymentMethod || "") !== filters.method) || (filters.status && (d.status || "") !== filters.status)) return false;
      const day = d.date ? new Date(d.date).toISOString().slice(0, 10) : "";
      return (!filters.dateFrom || day >= filters.dateFrom) && (!filters.dateTo || day <= filters.dateTo);
    });
    return [...list].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortKey === "amount") return ((Number(a.amount) || 0) - (Number(b.amount) || 0)) * mul;
      if (sortKey === "date") return (new Date(a.date).getTime() - new Date(b.date).getTime()) * mul;
      return String(a[sortKey] || "").localeCompare(String(b[sortKey] || "")) * mul;
    });
  }, [donations, filters, sortKey, sortDir]);

  const completedTotal = useMemo(() => processed.filter((d) => (d.status || "").toLowerCase() === "completed").reduce((s, d) => s + (Number(d.amount) || 0), 0), [processed]);
  const allTotal = useMemo(() => processed.reduce((s, d) => s + (Number(d.amount) || 0), 0), [processed]);
  const toggleSort = (k: SortKey) => { if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc")); else { setSortKey(k); setSortDir(k === "amount" || k === "date" ? "desc" : "asc"); } };
  const SortIcon = ({ k }: { k: SortKey }) => sortKey !== k ? <ArrowUpDown className="w-3 h-3 opacity-40" /> : sortDir === "asc" ? <ArrowUp className="w-3 h-3 text-amber-600" /> : <ArrowDown className="w-3 h-3 text-amber-600" />;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
        <div>
          <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
            Donors Ledger
            {isSuperAdmin && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#c99335]/10 text-[#c99335] border border-[#c99335]/30"><Crown className="w-3 h-3" /> Super Admin</span>}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Contributions recorded under this campaign</p>
        </div>
        <button onClick={() => setExportOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 text-sm font-semibold transition-all shadow-sm">
          <Download className="w-4 h-4" /> Export Report
        </button>
      </div>
      <DonorsTableToolbar filters={filters} onChange={setFilters} methods={methods} statuses={statuses} shownCount={processed.length} totalCount={donations.length} completedTotal={completedTotal} allTotal={allTotal} />
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
              {([["donorName", "Donor", "pl-2"], ["amount", "Amount", ""], ["paymentMethod", "Payment Method", ""], ["date", "Date", ""], ["status", "Status", ""]] as [SortKey, string, string][]).map(([k, label, pad]) => (
                <th key={k} className={`pb-3 ${pad}`}><button onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 hover:text-gray-700 uppercase">{label} <SortIcon k={k} /></button></th>
              ))}
              <th className="pb-3 pr-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {processed.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-sm text-gray-400">No donations match the current filters.</td></tr>
            ) : processed.map((d) => (
              <DonorsTableRow key={d.id} donation={d} canManage={canManage} canDelete={canDelete} processingId={processingId} onComplete={handleComplete} onEdit={openManage} onDelete={setDeleteDonation} />
            ))}
          </tbody>
        </table>
      </div>
      <DonorsExportModal open={exportOpen} onClose={() => setExportOpen(false)} driveTitle={driveTitle} driveTarget={driveTarget} filteredRows={processed} allRows={donations} />
      <DonorsTableEditModal donation={manageDonation} formData={formData} isSaving={isSaving} onChange={setFormData} onClose={() => setManageDonation(null)} onSubmit={handleSave} />
      <DonorsTableDeleteModal donation={deleteDonation} isDeleting={isDeleting} onClose={() => setDeleteDonation(null)} onConfirm={handleDelete} />
    </div>
  );
}
