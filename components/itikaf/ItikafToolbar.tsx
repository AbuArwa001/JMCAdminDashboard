"use client";

import { RotateCcw, Search } from "lucide-react";

export interface ItikafFilterState {
  applicant: string;
  code: string;
  idOrPhone: string;
  area: string;
  medical: string;
  status: string;
  dateFrom: string;
  dateTo: string;
}

export const EMPTY_ITIKAF_FILTERS: ItikafFilterState = {
  applicant: "", code: "", idOrPhone: "", area: "", medical: "", status: "", dateFrom: "", dateTo: "",
};

interface Props {
  filters: ItikafFilterState;
  onChange: (next: ItikafFilterState) => void;
  areas: string[];
  shownCount: number;
  totalCount: number;
}

export function ItikafToolbar({ filters, onChange, areas, shownCount, totalCount }: Props) {
  const hasActive = Object.values(filters).some(Boolean);
  const set = (k: keyof ItikafFilterState, v: string) => onChange({ ...filters, [k]: v });
  const cls = "w-full px-2.5 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-teal-600";

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        <div className="relative col-span-2 sm:col-span-1">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
          <input value={filters.applicant} onChange={(e) => set("applicant", e.target.value)} placeholder="Applicant / NOK" className={`${cls} pl-8`} />
        </div>
        <input value={filters.code} onChange={(e) => set("code", e.target.value)} placeholder="Pass code" className={cls} />
        <input value={filters.idOrPhone} onChange={(e) => set("idOrPhone", e.target.value)} placeholder="ID or Phone" className={cls} />
        <select value={filters.area} onChange={(e) => set("area", e.target.value)} className={cls}>
          <option value="">All Areas</option>
          {areas.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <input value={filters.medical} onChange={(e) => set("medical", e.target.value)} placeholder="Medical filter" className={cls} />
        <select value={filters.status} onChange={(e) => set("status", e.target.value)} className={cls}>
          <option value="">All Statuses</option>
          {["Pending", "Approved", "Checked-In", "Rejected"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="date" value={filters.dateFrom} onChange={(e) => set("dateFrom", e.target.value)} title="From date" className={cls} />
        <input type="date" value={filters.dateTo} onChange={(e) => set("dateTo", e.target.value)} title="To date" className={cls} />
      </div>
      <div className="flex items-center justify-between text-xs text-gray-500 px-1">
        <span>Showing <b className="text-gray-900">{shownCount}</b> of <b className="text-gray-900">{totalCount}</b> applicants</span>
        {hasActive && (
          <button onClick={() => onChange(EMPTY_ITIKAF_FILTERS)} className="inline-flex items-center gap-1 text-teal-700 font-semibold hover:underline">
            <RotateCcw className="w-3 h-3" /> Reset Filters
          </button>
        )}
      </div>
    </div>
  );
}
