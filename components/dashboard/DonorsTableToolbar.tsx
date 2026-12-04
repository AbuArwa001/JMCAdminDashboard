"use client";

import { RotateCcw, Search } from "lucide-react";

export interface DonorsFilterState {
  donor: string;
  minAmount: string;
  maxAmount: string;
  method: string;
  status: string;
  dateFrom: string;
  dateTo: string;
}

export const EMPTY_DONORS_FILTER: DonorsFilterState = {
  donor: "", minAmount: "", maxAmount: "", method: "", status: "", dateFrom: "", dateTo: "",
};

interface Props {
  filters: DonorsFilterState;
  onChange: (next: DonorsFilterState) => void;
  methods: string[];
  statuses: string[];
  shownCount: number;
  totalCount: number;
  completedTotal: number;
  allTotal: number;
}

export function DonorsTableToolbar({
  filters, onChange, methods, statuses, shownCount, totalCount, completedTotal, allTotal,
}: Props) {
  const hasActive = Object.values(filters).some(Boolean);
  const set = (k: keyof DonorsFilterState, v: string) => onChange({ ...filters, [k]: v });
  const inputCls = "w-full px-2.5 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-500";

  return (
    <div className="mb-4 space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
        <div className="relative col-span-2 sm:col-span-1">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2" />
          <input value={filters.donor} onChange={(e) => set("donor", e.target.value)} placeholder="Filter donor..." className={`${inputCls} pl-8`} />
        </div>
        <input type="number" min="0" value={filters.minAmount} onChange={(e) => set("minAmount", e.target.value)} placeholder="Min KES" className={inputCls} />
        <input type="number" min="0" value={filters.maxAmount} onChange={(e) => set("maxAmount", e.target.value)} placeholder="Max KES" className={inputCls} />
        <select value={filters.method} onChange={(e) => set("method", e.target.value)} className={inputCls}>
          <option value="">All Methods</option>
          {methods.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select value={filters.status} onChange={(e) => set("status", e.target.value)} className={inputCls}>
          <option value="">All Statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="date" value={filters.dateFrom} onChange={(e) => set("dateFrom", e.target.value)} title="From date" className={inputCls} />
        <input type="date" value={filters.dateTo} onChange={(e) => set("dateTo", e.target.value)} title="To date" className={inputCls} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 bg-gray-50/80 px-3 py-2 rounded-xl border border-gray-100">
        <div className="flex flex-wrap items-center gap-3">
          <span>Showing <b className="text-gray-900">{shownCount}</b> of <b className="text-gray-900">{totalCount}</b></span>
          <span>•</span>
          <span>Completed: <b className="text-emerald-700">KES {completedTotal.toLocaleString()}</b></span>
          <span>•</span>
          <span>All Statuses: <b className="text-gray-800">KES {allTotal.toLocaleString()}</b></span>
        </div>
        {hasActive && (
          <button onClick={() => onChange(EMPTY_DONORS_FILTER)} className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-800 font-semibold">
            <RotateCcw className="w-3 h-3" /> Reset Filters
          </button>
        )}
      </div>
    </div>
  );
}
