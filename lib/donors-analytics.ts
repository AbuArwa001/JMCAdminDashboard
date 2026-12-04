import { Donation } from "@/lib/data";

export interface DonorExportRow {
  index: number; donorName: string; amount: number; paymentMethod: string;
  date: string; status: string; cumulativeCompleted: number; cumulativeAll: number;
}

export interface DonorsAnalytics {
  rows: DonorExportRow[];
  summary: {
    driveTitle: string; targetGoal: number; completedTotal: number; pendingTotal: number;
    failedTotal: number; allTotal: number; goalCompletionPct: number; totalCount: number;
    completedCount: number; pendingCount: number; failedCount: number; uniqueDonors: number;
    avgCompleted: number; medianCompleted: number; largestCompleted: number; smallestCompleted: number;
  };
  byMethod: Array<{ method: string; count: number; completedTotal: number; allTotal: number; sharePct: number }>;
  byStatus: Array<{ status: string; count: number; total: number; sharePct: number }>;
  topDonors: Array<{ donorName: string; count: number; completedTotal: number; sharePct: number }>;
  dailyTrend: Array<{ date: string; count: number; dailyCompleted: number; cumulativeCompleted: number }>;
}

const isDone = (s?: string) => (s || "").toLowerCase() === "completed";
const isFail = (s?: string) => ["failed", "cancelled", "canceled"].includes((s || "").toLowerCase());
const r2 = (n: number) => Number(n.toFixed(2));
const pct = (part: number, whole: number) => (whole > 0 ? Number(((part / whole) * 100).toFixed(1)) : 0);

export function computeDonorsAnalytics(items: Donation[], driveTitle: string, targetGoal = 0): DonorsAnalytics {
  let runDone = 0, runAll = 0;
  const rows: DonorExportRow[] = items.map((d, i) => {
    const amt = Number(d.amount) || 0;
    runAll += amt;
    if (isDone(d.status)) runDone += amt;
    return {
      index: i + 1, donorName: d.donorName || "Anonymous", amount: amt,
      paymentMethod: d.paymentMethod || "Unknown", status: d.status || "Pending",
      date: d.date ? new Date(d.date).toISOString().slice(0, 10) : "",
      cumulativeCompleted: r2(runDone), cumulativeAll: r2(runAll),
    };
  });

  const doneAmts = rows.filter((r) => isDone(r.status)).map((r) => r.amount).sort((a, b) => a - b);
  const completedTotal = doneAmts.reduce((s, a) => s + a, 0);
  const failedRows = rows.filter((r) => isFail(r.status));
  const pendingRows = rows.filter((r) => !isDone(r.status) && !isFail(r.status));
  const failedTotal = failedRows.reduce((s, r) => s + r.amount, 0);
  const pendingTotal = pendingRows.reduce((s, r) => s + r.amount, 0);
  const allTotal = rows.reduce((s, r) => s + r.amount, 0);
  const mid = Math.floor(doneAmts.length / 2);
  const medianCompleted = !doneAmts.length ? 0 : doneAmts.length % 2 ? doneAmts[mid] : (doneAmts[mid - 1] + doneAmts[mid]) / 2;

  const mMap = new Map<string, { count: number; completedTotal: number; allTotal: number }>();
  const sMap = new Map<string, { count: number; total: number }>();
  const dMap = new Map<string, { count: number; completedTotal: number }>();
  const dayMap = new Map<string, { count: number; dailyCompleted: number }>();

  for (const r of rows) {
    const m = mMap.get(r.paymentMethod) || { count: 0, completedTotal: 0, allTotal: 0 };
    m.count += 1; m.allTotal += r.amount; if (isDone(r.status)) m.completedTotal += r.amount;
    mMap.set(r.paymentMethod, m);
    const st = sMap.get(r.status) || { count: 0, total: 0 };
    st.count += 1; st.total += r.amount; sMap.set(r.status, st);
    const dn = dMap.get(r.donorName) || { count: 0, completedTotal: 0 };
    dn.count += 1; if (isDone(r.status)) dn.completedTotal += r.amount; dMap.set(r.donorName, dn);
    const dayKey = r.date || "Unknown";
    const dy = dayMap.get(dayKey) || { count: 0, dailyCompleted: 0 };
    dy.count += 1; if (isDone(r.status)) dy.dailyCompleted += r.amount; dayMap.set(dayKey, dy);
  }

  let dayCum = 0;
  const dailyTrend = Array.from(dayMap.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([date, v]) => {
    dayCum += v.dailyCompleted;
    return { date, count: v.count, dailyCompleted: r2(v.dailyCompleted), cumulativeCompleted: r2(dayCum) };
  });

  return {
    rows,
    summary: {
      driveTitle, targetGoal, completedTotal: r2(completedTotal), pendingTotal: r2(pendingTotal),
      failedTotal: r2(failedTotal), allTotal: r2(allTotal), goalCompletionPct: pct(completedTotal, targetGoal),
      totalCount: rows.length, completedCount: doneAmts.length, pendingCount: pendingRows.length,
      failedCount: failedRows.length, uniqueDonors: dMap.size,
      avgCompleted: doneAmts.length ? r2(completedTotal / doneAmts.length) : 0, medianCompleted: r2(medianCompleted),
      largestCompleted: doneAmts.length ? doneAmts[doneAmts.length - 1] : 0, smallestCompleted: doneAmts.length ? doneAmts[0] : 0,
    },
    byMethod: Array.from(mMap.entries()).map(([method, v]) => ({ method, ...v, sharePct: pct(v.completedTotal, completedTotal) })).sort((a, b) => b.completedTotal - a.completedTotal),
    byStatus: Array.from(sMap.entries()).map(([status, v]) => ({ status, ...v, sharePct: pct(v.total, allTotal) })).sort((a, b) => b.total - a.total),
    topDonors: Array.from(dMap.entries()).map(([donorName, v]) => ({ donorName, ...v, sharePct: pct(v.completedTotal, completedTotal) })).sort((a, b) => b.completedTotal - a.completedTotal).slice(0, 25),
    dailyTrend,
  };
}
