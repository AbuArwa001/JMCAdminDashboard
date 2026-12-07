"use client";

import { CheckCircle2, Eye, Trash2 } from "lucide-react";
import { ItikafRegistration } from "@/lib/services/itikaf";

interface Props {
  rows: ItikafRegistration[];
  onInspect: (r: ItikafRegistration) => void;
  onQuickApprove: (r: ItikafRegistration) => void;
  onDelete: (r: ItikafRegistration) => void;
}

const badgeCls = (s: string) => {
  if (s === "Approved") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s === "Checked-In") return "bg-teal-50 text-teal-700 border-teal-200";
  if (s === "Rejected") return "bg-rose-50 text-rose-700 border-rose-200";
  return "bg-amber-50 text-amber-700 border-amber-200";
};

export function ItikafTable({ rows, onInspect, onQuickApprove, onDelete }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="text-[11px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
            <th className="py-3.5 pl-5">Applicant</th>
            <th className="py-3.5">Pass Code</th>
            <th className="py-3.5">ID No & Phone</th>
            <th className="py-3.5">Area</th>
            <th className="py-3.5">Status</th>
            <th className="py-3.5 pr-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50 text-xs">
          {rows.length === 0 ? (
            <tr><td colSpan={6} className="py-12 text-center text-gray-400">No Itikaf registrations found.</td></tr>
          ) : rows.map((r) => (
            <tr key={r.id} className="hover:bg-teal-50/30 transition-colors">
              <td className="py-3 pl-5">
                <div className="flex items-center gap-3">
                  <img src={r.passport_photo_url} alt={r.full_name} className="w-10 h-10 rounded-xl object-cover border border-gray-200 bg-gray-100" />
                  <div>
                    <div className="font-bold text-gray-900">{r.full_name}</div>
                    <div className="text-[11px] text-gray-400">NOK: {r.next_of_kin_name}</div>
                  </div>
                </div>
              </td>
              <td className="py-3 font-mono font-bold text-teal-700">{r.registration_code}</td>
              <td className="py-3">
                <div className="font-semibold text-gray-800">{r.id_number}</div>
                <div className="text-[11px] text-gray-500">{r.phone_number}</div>
              </td>
              <td className="py-3 text-gray-600">{r.residential_area}</td>
              <td className="py-3">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${badgeCls(r.status)}`}>{r.status}</span>
              </td>
              <td className="py-3 pr-5 text-right">
                <div className="inline-flex items-center gap-1">
                  {r.status === "Pending" && (
                    <button onClick={() => onQuickApprove(r)} title="Quick Approve" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"><CheckCircle2 className="w-4 h-4" /></button>
                  )}
                  <button onClick={() => onInspect(r)} title="Inspect & Review" className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"><Eye className="w-4 h-4" /></button>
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
