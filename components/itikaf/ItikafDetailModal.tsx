"use client";

import { useState, useEffect } from "react";
import { X, ExternalLink, Save, Loader2 } from "lucide-react";
import { ItikafRegistration } from "@/lib/services/itikaf";

interface Props { reg: ItikafRegistration | null; onClose: () => void; onSave: (id: number, status: string, notes: string) => Promise<void>; }
const STATUSES = ["Pending", "Approved", "Checked-In", "Rejected"];

export function ItikafDetailModal({ reg, onClose, onSave }: Props) {
  const [status, setStatus] = useState("Pending");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (reg) { setStatus(reg.status || "Pending"); setNotes(reg.admin_notes || ""); }
  }, [reg]);

  if (!reg) return null;

  const handleSubmit = async () => {
    setSaving(true);
    try { await onSave(reg.id, status, notes); onClose(); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <img src={reg.passport_photo_url} alt={reg.full_name} className="w-14 h-14 rounded-xl object-cover border border-gray-200" />
            <div>
              <span className="text-[11px] font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">{reg.registration_code} • {reg.season_label}</span>
              <h3 className="text-lg font-bold text-gray-900 mt-1">{reg.full_name}</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            ["ID / Passport No", reg.id_number],
            ["Mobile Number", reg.phone_number],
            ["Residential Area", reg.residential_area],
            ["Next of Kin", `${reg.next_of_kin_name} (${reg.next_of_kin_phone})`],
          ].map(([label, val]) => (
            <div key={label} className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="text-gray-400 font-semibold uppercase text-[10px]">{label}</div>
              <div className="text-gray-900 font-bold mt-0.5">{val}</div>
            </div>
          ))}
        </div>

        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100 text-xs">
          <div className="text-amber-700 font-bold uppercase text-[10px]">Medical Condition / History</div>
          <div className="text-gray-800 mt-1 whitespace-pre-wrap">{reg.medical_condition || "None"}</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ["Passport Photo", reg.passport_photo_url],
            ["ID / Passport Copy", reg.id_document_url],
          ].map(([label, url]) => (
            <div key={label} className="border border-gray-200 rounded-xl p-2.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-gray-700">
                <span>{label}</span>
                <a href={url} target="_blank" rel="noreferrer" className="text-teal-700 hover:underline inline-flex items-center gap-1">Open <ExternalLink className="w-3 h-3" /></a>
              </div>
              <img src={url} alt={label} className="w-full h-40 object-cover rounded-lg bg-gray-100" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-100">
          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-gray-200 bg-gray-50">
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Committee Notes</label>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional allocation / medical note..." className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50" />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600">Cancel</button>
          <button onClick={handleSubmit} disabled={saving} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f172a] text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save Decision
          </button>
        </div>
      </div>
    </div>
  );
}
