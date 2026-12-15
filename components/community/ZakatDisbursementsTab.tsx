import { useState } from "react";
import { format } from "date-fns";
import { Plus, Trash2 } from "lucide-react";

const DEFAULT_ASNAF = [
  "Fuqara (Poor)",
  "Masakin (Needy)",
  "Amil (Administrators)",
  "Muallaf (New Muslims)",
  "Riqab (Captives / Relief)",
  "Gharimin (Debtors)",
  "Fi Sabilillah (Cause of Allah)",
  "Ibnus Sabil (Wayfarer)",
];

interface Props {
  disbursements: any[];
  asnafCategories?: string[];
  availableBalance: number;
  isSubmitting: boolean;
  onCreate: (payload: any) => Promise<boolean>;
  onDelete: (id: string) => void;
}

export function ZakatDisbursementsTab({
  disbursements,
  asnafCategories = DEFAULT_ASNAF,
  availableBalance,
  isSubmitting,
  onCreate,
  onDelete,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    beneficiary_name: "",
    beneficiary_contact: "",
    asnaf_category: asnafCategories[0] || DEFAULT_ASNAF[0],
    amount: "",
    disbursement_method: "M-Pesa B2C",
    reference_code: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onCreate(form);
    if (ok) {
      setShowForm(false);
      setForm({
        beneficiary_name: "",
        beneficiary_contact: "",
        asnaf_category: asnafCategories[0] || DEFAULT_ASNAF[0],
        amount: "",
        disbursement_method: "M-Pesa B2C",
        reference_code: "",
        notes: "",
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Asnaf Disbursements ({disbursements.length})</h2>
          <p className="text-xs text-gray-500">Available Zakat Balance: <span className="font-bold text-emerald-700">KES {Number(availableBalance || 0).toLocaleString()}</span></p>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 w-fit">
          <Plus className="w-4 h-4" /> Record Disbursement
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="font-bold text-gray-900">New Zakat Distribution</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Beneficiary / Program *</label>
              <input required type="text" className="w-full p-2 border rounded-lg text-sm" value={form.beneficiary_name} onChange={(e) => setForm({ ...form, beneficiary_name: e.target.value })} placeholder="e.g. Amina Hassan / Kibra Aid" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Asnaf Category *</label>
              <select className="w-full p-2 border rounded-lg text-sm bg-white" value={form.asnaf_category} onChange={(e) => setForm({ ...form, asnaf_category: e.target.value })}>
                {asnafCategories.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Amount (KES) *</label>
              <input required type="number" min="1" step="0.01" className="w-full p-2 border rounded-lg text-sm" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Channel</label>
              <select className="w-full p-2 border rounded-lg text-sm bg-white" value={form.disbursement_method} onChange={(e) => setForm({ ...form, disbursement_method: e.target.value })}>
                <option value="M-Pesa B2C">M-Pesa B2C</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash Voucher">Cash Voucher</option>
                <option value="Aid Package">Food / Medical Aid Package</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Phone / ID Contact</label>
              <input type="text" className="w-full p-2 border rounded-lg text-sm" value={form.beneficiary_contact} onChange={(e) => setForm({ ...form, beneficiary_contact: e.target.value })} placeholder="07..." />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Reference Code (optional)</label>
              <input type="text" className="w-full p-2 border rounded-lg text-sm font-mono" value={form.reference_code} onChange={(e) => setForm({ ...form, reference_code: e.target.value })} placeholder="Auto-generated if blank" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Sharia Committee Notes</label>
            <textarea rows={2} className="w-full p-2 border rounded-lg text-sm" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-sm font-semibold">Save Disbursement</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {disbursements.length === 0 ? (
          <div className="p-12 text-center text-gray-500 text-sm">No Zakat disbursements recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-gray-500 font-semibold">
                <tr>
                  <th className="px-4 py-3 text-left">Beneficiary / Program</th>
                  <th className="px-4 py-3 text-left">Asnaf</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Channel & Ref</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {disbursements.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900">{d.beneficiary_name}</div>
                      {d.beneficiary_contact && <div className="text-xs text-gray-400">{d.beneficiary_contact}</div>}
                    </td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800">{d.asnaf_category}</span></td>
                    <td className="px-4 py-3 font-bold text-gray-900">KES {Number(d.amount || 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{d.disbursement_method} • <span className="font-mono">{d.reference_code || "—"}</span></td>
                    <td className="px-4 py-3 text-xs text-gray-500">{d.disbursed_at ? format(new Date(d.disbursed_at), "PP") : "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => onDelete(d.id)} className="p-1.5 text-gray-400 hover:text-red-600" title="Delete entry"><Trash2 className="w-4 h-4" /></button>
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
