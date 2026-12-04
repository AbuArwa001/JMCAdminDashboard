import * as XLSX from "xlsx";
import { Donation } from "@/lib/data";
import { computeDonorsAnalytics, DonorsAnalytics } from "./donors-analytics";

export interface ExportOptions {
  format: "xlsx" | "csv" | "pdf";
  includeCumulative: boolean;
  includeSummary: boolean;
  includeBreakdowns: boolean;
  includeTopDonors: boolean;
  includeDailyTrend: boolean;
}

const fmtKes = (n: number) => `KES ${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

function buildTxRecords(a: DonorsAnalytics, includeCumulative: boolean) {
  return a.rows.map((r) => {
    const base: Record<string, string | number> = {
      "#": r.index, Donor: r.donorName, "Amount (KES)": r.amount,
      "Payment Method": r.paymentMethod, Date: r.date, Status: r.status,
    };
    if (includeCumulative) {
      base["Cumulative Completed (KES)"] = r.cumulativeCompleted;
      base["Cumulative All (KES)"] = r.cumulativeAll;
    }
    return base;
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

function exportXlsx(a: DonorsAnalytics, opts: ExportOptions, baseName: string) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(buildTxRecords(a, opts.includeCumulative)), "Transactions");
  if (opts.includeSummary) {
    const s = a.summary;
    const rows = [
      { Metric: "Campaign", Value: s.driveTitle }, { Metric: "Target Goal (KES)", Value: s.targetGoal },
      { Metric: "Total Raised - Completed (KES)", Value: s.completedTotal }, { Metric: "Goal Completion (%)", Value: `${s.goalCompletionPct}%` },
      { Metric: "Pending Total (KES)", Value: s.pendingTotal }, { Metric: "Failed/Cancelled Total (KES)", Value: s.failedTotal },
      { Metric: "Total Transactions", Value: s.totalCount }, { Metric: "Completed Count", Value: s.completedCount },
      { Metric: "Unique Donors", Value: s.uniqueDonors }, { Metric: "Average Completed (KES)", Value: s.avgCompleted },
      { Metric: "Median Completed (KES)", Value: s.medianCompleted }, { Metric: "Largest Completed (KES)", Value: s.largestCompleted },
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Executive Summary");
  }
  if (opts.includeBreakdowns) {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(a.byMethod.map((m) => ({ Method: m.method, Count: m.count, "Completed (KES)": m.completedTotal, "All (KES)": m.allTotal, "Share %": m.sharePct }))), "By Payment Method");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(a.byStatus.map((x) => ({ Status: x.status, Count: x.count, "Total (KES)": x.total, "Share %": x.sharePct }))), "By Status");
  }
  if (opts.includeTopDonors) {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(a.topDonors.map((d, i) => ({ Rank: i + 1, Donor: d.donorName, Transactions: d.count, "Completed Total (KES)": d.completedTotal, "Share %": d.sharePct }))), "Top Donors");
  }
  if (opts.includeDailyTrend) {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(a.dailyTrend.map((t) => ({ Date: t.date, Transactions: t.count, "Daily Completed (KES)": t.dailyCompleted, "Cumulative Completed (KES)": t.cumulativeCompleted }))), "Daily Trend");
  }
  XLSX.writeFile(wb, `${baseName}.xlsx`);
}

function exportCsv(a: DonorsAnalytics, opts: ExportOptions, baseName: string) {
  const tx = buildTxRecords(a, opts.includeCumulative);
  const headers = tx.length ? Object.keys(tx[0]) : ["#", "Donor", "Amount (KES)", "Payment Method", "Date", "Status"];
  const lines = [headers.map(esc).join(","), ...tx.map((r) => headers.map((h) => esc(r[h])).join(","))];
  if (opts.includeSummary) {
    const s = a.summary;
    lines.push("", esc("EXECUTIVE SUMMARY"), `${esc("Campaign")},${esc(s.driveTitle)}`, `${esc("Completed Total (KES)")},${s.completedTotal}`, `${esc("Pending Total (KES)")},${s.pendingTotal}`, `${esc("Target Goal (KES)")},${s.targetGoal}`, `${esc("Goal Completion %")},${s.goalCompletionPct}%`, `${esc("Unique Donors")},${s.uniqueDonors}`, `${esc("Average Completed (KES)")},${s.avgCompleted}`, `${esc("Median Completed (KES)")},${s.medianCompleted}`);
  }
  if (opts.includeTopDonors) {
    lines.push("", esc("TOP DONORS"), "Rank,Donor,Count,Completed Total (KES),Share %", ...a.topDonors.map((d, i) => `${i + 1},${esc(d.donorName)},${d.count},${d.completedTotal},${d.sharePct}%`));
  }
  downloadBlob(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" }), `${baseName}.csv`);
}

function exportPdfReport(a: DonorsAnalytics, opts: ExportOptions) {
  const s = a.summary;
  const txRows = a.rows.map((r) => `<tr><td>${r.index}</td><td>${r.donorName}</td><td>${fmtKes(r.amount)}</td><td>${r.paymentMethod}</td><td>${r.date}</td><td>${r.status}</td>${opts.includeCumulative ? `<td><b>${fmtKes(r.cumulativeCompleted)}</b></td>` : ""}</tr>`).join("");
  const html = `<!doctype html><html><head><title>${s.driveTitle} - Analytical Report</title><style>body{font-family:system-ui,sans-serif;padding:28px;color:#111827}h1{margin:0 0 4px}p.sub{color:#6b7280;margin:0 0 18px;font-size:12px}.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0}.kpi{border:1px solid #e5e7eb;border-radius:10px;padding:10px}.kpi small{color:#6b7280;display:block;font-size:11px}.kpi b{font-size:16px}table{width:100%;border-collapse:collapse;margin:14px 0;font-size:12px}th,td{border-bottom:1px solid #e5e7eb;padding:7px 8px;text-align:left}th{background:#f9fafb;font-size:11px;text-transform:uppercase}</style></head><body><h1>${s.driveTitle}</h1><p class="sub">Jamia Mosque Committee • Analytical Donors Report • Generated ${new Date().toLocaleString()}</p>${opts.includeSummary ? `<div class="kpis"><div class="kpi"><small>Completed Raised</small><b>${fmtKes(s.completedTotal)}</b></div><div class="kpi"><small>Goal Progress</small><b>${s.goalCompletionPct}%</b></div><div class="kpi"><small>Unique Donors</small><b>${s.uniqueDonors}</b></div><div class="kpi"><small>Avg / Median</small><b>${fmtKes(s.avgCompleted)} / ${fmtKes(s.medianCompleted)}</b></div></div>` : ""}${opts.includeBreakdowns ? `<h3>Payment Method Breakdown</h3><table><thead><tr><th>Method</th><th>Tx</th><th>Completed</th><th>Share</th></tr></thead><tbody>${a.byMethod.map((m) => `<tr><td>${m.method}</td><td>${m.count}</td><td>${fmtKes(m.completedTotal)}</td><td>${m.sharePct}%</td></tr>`).join("")}</tbody></table>` : ""}${opts.includeTopDonors ? `<h3>Top Donors</h3><table><thead><tr><th>#</th><th>Donor</th><th>Tx</th><th>Completed Total</th><th>Share</th></tr></thead><tbody>${a.topDonors.slice(0, 10).map((d, i) => `<tr><td>${i + 1}</td><td>${d.donorName}</td><td>${d.count}</td><td>${fmtKes(d.completedTotal)}</td><td>${d.sharePct}%</td></tr>`).join("")}</tbody></table>` : ""}<h3>Transactions Ledger (${a.rows.length})</h3><table><thead><tr><th>#</th><th>Donor</th><th>Amount</th><th>Method</th><th>Date</th><th>Status</th>${opts.includeCumulative ? "<th>Cumulative Completed</th>" : ""}</tr></thead><tbody>${txRows}</tbody></table><script>window.onload=()=>window.print();</script></body></html>`;
  const w = window.open("", "_blank", "width=1024,height=760");
  if (w) { w.document.write(html); w.document.close(); }
}

export function runDonorsExport(items: Donation[], driveTitle: string, targetGoal: number, opts: ExportOptions) {
  const analytics = computeDonorsAnalytics(items, driveTitle, targetGoal);
  const slug = `${driveTitle.replace(/[^a-zA-Z0-9]+/g, "_").toLowerCase()}_report_${new Date().toISOString().slice(0, 10)}`;
  if (opts.format === "xlsx") exportXlsx(analytics, opts, slug);
  else if (opts.format === "csv") exportCsv(analytics, opts, slug);
  else exportPdfReport(analytics, opts);
}
