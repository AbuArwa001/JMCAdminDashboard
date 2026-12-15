import { format } from "date-fns";
import { Search, Download, CheckCircle2 } from "lucide-react";

interface Props {
  transactions: any[];
  search: string;
  setSearch: (s: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  methodFilter: string;
  setMethodFilter: (s: string) => void;
  onVerifyCash: (id: string) => void;
}

export function ZakatTransactionsTab({
  transactions, search, setSearch, statusFilter, setStatusFilter, methodFilter, setMethodFilter, onVerifyCash,
}: Props) {
  const exportCsv = () => {
    const headers = ["Donor", "Account", "Amount (KES)", "Method", "Reference", "M-Pesa Receipt", "Status", "Date"];
    const rows = transactions.map((t) => [
      `"${(t.account_name || "Anonymous").replace(/"/g, '""')}"`,
      `"${t.account_number || ""}"`,
      t.amount,
      t.payment_method,
      t.transaction_reference || "",
      t.mpesa_receipt || "",
      t.payment_status,
      t.donated_at || "",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jamia_zakat_ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="flex flex-wrap gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search Muzakki, phone, receipt or reference..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm bg-white"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm bg-white">
            <option value="">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>
          <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm bg-white">
            <option value="">All Methods</option>
            <option value="M-Pesa">M-Pesa</option>
            <option value="Cash">Cash Pledge</option>
            <option value="Card">Card</option>
            <option value="PayPal">PayPal</option>
          </select>
        </div>
        <button onClick={exportCsv} disabled={transactions.length === 0} className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50 w-fit">
          <Download className="w-4 h-4" /> Export CSV ({transactions.length})
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {transactions.length === 0 ? (
          <div className="p-12 text-center text-gray-500 text-sm">No Zakat contributions recorded matching your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-gray-500 font-semibold">
                <tr>
                  <th className="px-4 py-3 text-left">Donor (Muzakki)</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Method</th>
                  <th className="px-4 py-3 text-left">Reference / Receipt</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900">{t.account_name || "Anonymous"}</div>
                      <div className="text-xs text-gray-400">{t.account_number || "—"}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-gray-900">KES {Number(t.amount || 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-700">{t.payment_method}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{t.mpesa_receipt || t.transaction_reference || "—"}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{t.donated_at ? format(new Date(t.donated_at), "PP p") : "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${t.payment_status === "Completed" ? "bg-emerald-50 text-emerald-700" : t.payment_status === "Pending" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}>
                        {t.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {t.payment_status === "Pending" && t.payment_method === "Cash" && (
                        <button onClick={() => onVerifyCash(t.id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verify Cash
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
