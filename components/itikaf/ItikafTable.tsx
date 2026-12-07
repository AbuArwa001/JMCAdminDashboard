"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, CheckCircle2, CreditCard, Eye, FileDown, Trash2 } from "lucide-react";
import { ItikafRegistration } from "@/lib/services/itikaf";

export type ItikafSortKey = "full_name" | "registration_code" | "id_number" | "residential_area" | "status" | "created_at";

interface Props {
  rows: ItikafRegistration[];
  selectedIds: Set<number>;
  sortKey: ItikafSortKey;
  sortDir: "asc" | "desc";
  onSort: (k: ItikafSortKey) => void;
  onToggleSelect: (id: number) => void;
  onToggleAllApproved: () => void;
  onInspect: (r: ItikafRegistration) => void;
  onDownloadDossier: (r: ItikafRegistration) => void;
  onDownloadCard: (r: ItikafRegistration) => void;
  onQuickApprove: (r: ItikafRegistration) => void;
  onDelete: (r: ItikafRegistration) => void;
}

const badgeCls = (s: string) => s === "Approved" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : s === "Checked-In" ? "bg-teal-50 text-teal-700 border-teal-200" : s === "Rejected" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-amber-50 text-amber-700 border-amber-200";
const isEligible = (r: ItikafRegistration) => r.status === "Approved" || r.status === "Checked-In";

export function ItikafTable({ rows, selectedIds, sortKey, sortDir, onSort, onToggleSelect, onToggleAllApproved, onInspect, onDownloadDossier, onDownloadCard, onQuickApprove, onDelete }: Props) {
  const eligible = rows.filter(isEligible);
  const allSelected = eligible.length > 0 && eligible.every((r) => selectedIds.has(r.id));
  const SortIcon = ({ k }: { k: ItikafSortKey }) => sortKey !== k ? <ArrowUpDown className="w-3 h-3 opacity-40" /> : sortDir === "asc" ? <ArrowUp className="w-3 h-3 text-teal-700" /> : <ArrowDown className="w-3 h-3 text-teal-700" />;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="text-[11px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
            <th className="py-3.5 pl-4 w-8"><input type="checkbox" checked={allSelected} onChange={onToggleAllApproved} title="Select all Approved / Checked-In" className="rounded accent-teal-700" /></th>
            {([["full_name", "Applicant"], ["registration_code", "Pass Code"], ["id_number", "ID & Phone"], ["residential_area", "Area"], ["status", "Status"], ["created_at", "Applied"]] as [ItikafSortKey, string][]).map(([k, lbl]) => (
              <th key={k} className="py-3.5"><button onClick={() => onSort(k)} className="inline-flex items-center gap-1 hover:text-gray-700 uppercase">{lbl} <SortIcon k={k} /></button></th>
            ))}
            <th className="py-3.5 pr-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50 text-xs">
          {rows.length === 0 ? (
            <tr><td colSpan={8} className="py-12 text-center text-gray-400">No Itikaf registrations match your filters.</td></tr>
          ) : rows.map((r) => (
            <tr key={r.id} className="hover:bg-teal-50/30 transition-colors">
              <td className="py-3 pl-4"><input type="checkbox" disabled={!isEligible(r)} checked={selectedIds.has(r.id)} onChange={() => onToggleSelect(r.id)} title={isEligible(r) ? "Select for ZIP download" : "Approve first to include in ZIP"} className="rounded accent-teal-700 disabled:opacity-30" /></td>
              <td className="py-3">
                <div className="flex items-center gap-3">
                  <img src={r.passport_photo_url} alt={r.full_name} className="w-10 h-10 rounded-xl object-cover border border-gray-200 bg-gray-100" />
                  <div><div className="font-bold text-gray-900">{r.full_name}</div><div className="text-[11px] text-gray-400">NOK: {r.next_of_kin_name}</div></div>
                </div>
              </td>
              <td className="py-3 font-mono font-bold text-teal-700">{r.registration_code}</td>
              <td className="py-3"><div className="font-semibold text-gray-800">{r.id_number}</div><div className="text-[11px] text-gray-500">{r.phone_number}</div></td>
              <td className="py-3 text-gray-600">{r.residential_area}</td>
              <td className="py-3"><span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${badgeCls(r.status)}`}>{r.status}</span></td>
              <td className="py-3 text-gray-500 font-mono text-[11px]">{new Date(r.created_at).toLocaleDateString()}</td>
              <td className="py-3 pr-5 text-right">
                <div className="inline-flex items-center gap-1">
                  {r.status === "Pending" && <button onClick={() => onQuickApprove(r)} title="Quick Approve" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"><CheckCircle2 className="w-4 h-4" /></button>}
                  <button onClick={() => onDownloadDossier(r)} title="Download Executive Dossier PDF" className="p-1.5 rounded-lg text-teal-700 hover:bg-teal-50"><FileDown className="w-4 h-4" /></button>
                  <button onClick={() => onDownloadCard(r)} title="Download Print-Ready ID Card PDF" className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-50"><CreditCard className="w-4 h-4" /></button>
                  <button onClick={() => onInspect(r)} title="Inspect Full Dossier" className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100"><Eye className="w-4 h-4" /></button>
                  <button onClick={() => onDelete(r)} title="Delete" className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
