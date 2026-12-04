"use client";

import { useState } from "react";
import { X, Download, FileSpreadsheet, FileText, Printer } from "lucide-react";
import { Donation } from "@/lib/data";
import { ExportOptions, runDonorsExport } from "@/lib/donors-export";

interface Props {
  open: boolean; onClose: () => void; driveTitle: string; driveTarget: number;
  filteredRows: Donation[]; allRows: Donation[];
}

export function DonorsExportModal({ open, onClose, driveTitle, driveTarget, filteredRows, allRows }: Props) {
  const [scope, setScope] = useState<"filtered" | "all">("filtered");
  const [opts, setOpts] = useState<ExportOptions>({
    format: "xlsx", includeCumulative: true, includeSummary: true,
    includeBreakdowns: true, includeTopDonors: true, includeDailyTrend: true,
  });

  if (!open) return null;
  const activeRows = scope === "filtered" ? filteredRows : allRows;
  const completedSum = activeRows.filter((r) => (r.status || "").toLowerCase() === "completed").reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const toggle = (key: keyof Omit<ExportOptions, "format">) => setOpts((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-md p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900">Export Analytical Report</h3>
            <p className="text-xs text-gray-500 mt-0.5">{activeRows.length} rows • Completed: KES {completedSum.toLocaleString()}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Format</label>
          <div className="grid grid-cols-3 gap-2">
            {([["xlsx", "Excel (.xlsx)", FileSpreadsheet], ["csv", "CSV (.csv)", FileText], ["pdf", "PDF Report", Printer]] as const).map(([val, label, Icon]) => (
              <button key={val} type="button" onClick={() => setOpts((p) => ({ ...p, format: val }))}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all ${opts.format === val ? "border-amber-500 bg-amber-50 text-amber-800" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Data Scope</label>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setScope("filtered")} className={`px-3 py-2 rounded-xl border text-xs font-semibold ${scope === "filtered" ? "border-amber-500 bg-amber-50 text-amber-800" : "border-gray-200 text-gray-600"}`}>
              Filtered View ({filteredRows.length})
            </button>
            <button type="button" onClick={() => setScope("all")} className={`px-3 py-2 rounded-xl border text-xs font-semibold ${scope === "all" ? "border-amber-500 bg-amber-50 text-amber-800" : "border-gray-200 text-gray-600"}`}>
              All Drive Rows ({allRows.length})
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Analytical Sections</label>
          <div className="space-y-1.5 text-xs text-gray-700">
            {([
              ["includeCumulative", "Running Cumulative Total column"],
              ["includeSummary", "Executive Summary & KPIs (avg, median, goal %)"],
              ["includeBreakdowns", "Payment Method & Status Breakdown"],
              ["includeTopDonors", "Top Donors Leaderboard"],
              ["includeDailyTrend", "Daily Cumulative Trend"],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input type="checkbox" checked={opts[key]} onChange={() => toggle(key)} className="rounded accent-amber-600" />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={() => { runDonorsExport(activeRows, driveTitle, driveTarget, opts); onClose(); }} disabled={activeRows.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f172a] text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-40">
            <Download className="w-3.5 h-3.5" /> Download Report
          </button>
        </div>
      </div>
    </div>
  );
}
