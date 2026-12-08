"use client";

import { useState } from "react";
import { Plus, Trash2, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createItikafSeason, deleteItikafSeason, ItikafSeason, updateItikafSeason } from "@/lib/services/itikaf";

interface Props {
  open: boolean;
  seasons: ItikafSeason[];
  onClose: () => void;
  onUpdated: (next: ItikafSeason[]) => void;
}

export function ItikafSeasonModal({ open, seasons, onClose, onUpdated }: Props) {
  const [hijri, setHijri] = useState("1448");
  const [greg, setGreg] = useState("2027");
  const [title, setTitle] = useState("Itikaf 1448 / 2027");
  const [capacity, setCapacity] = useState("");
  const [maxPerUser, setMaxPerUser] = useState("3");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const syncDefaults = (h: string, g: string) => { setHijri(h); setGreg(g); setTitle(`Itikaf ${h} / ${g}`); };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hijri.trim() || !greg.trim()) { toast.error("Hijri and Gregorian years are required"); return; }
    setSaving(true);
    try {
      const created = await createItikafSeason({
        title: title.trim() || `Itikaf ${hijri}/${greg}`,
        season_label: `${hijri.trim()}/${greg.trim()}`,
        hijri_year: hijri.trim(),
        gregorian_year: Number(greg),
        max_capacity: capacity ? Number(capacity) : null,
        max_per_user: maxPerUser ? Math.max(1, Number(maxPerUser)) : 3,
        start_date: startDate || null,
        end_date: endDate || null,
        is_open: true,
      });
      onUpdated([created, ...seasons]);
      toast.success(`Created ${created.title}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to create Itikaf year");
    } finally { setSaving(false); }
  };

  const toggleOpen = async (s: ItikafSeason) => {
    const u = await updateItikafSeason(s.id, { is_open: !s.is_open });
    onUpdated(seasons.map((x) => (x.id === s.id ? u : x)));
    toast.success(`${s.season_label} registration ${u.is_open ? "opened" : "closed"}`);
  };

  const remove = async (s: ItikafSeason) => {
    if (!confirm(`Delete Itikaf season ${s.season_label}? Existing applicant records will be kept.`)) return;
    await deleteItikafSeason(s.id);
    onUpdated(seasons.filter((x) => x.id !== s.id));
    toast.success("Season removed");
  };

  const cls = "w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl";
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div><h3 className="text-base font-extrabold text-gray-900">Manage Itikaf Years / Seasons</h3><p className="text-xs text-gray-500">Create new Ramadan Itikaf years & control open registrations</p></div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handleCreate} className="p-4 rounded-2xl bg-teal-50/50 border border-teal-100 space-y-3">
          <div className="text-xs font-bold text-teal-900">Create New Itikaf Year</div>
          <div className="grid grid-cols-2 gap-2.5">
            <input value={hijri} onChange={(e) => syncDefaults(e.target.value, greg)} placeholder="Hijri Year (e.g. 1448)" className={cls} />
            <input type="number" value={greg} onChange={(e) => syncDefaults(hijri, e.target.value)} placeholder="Gregorian Year (e.g. 2027)" className={cls} />
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className={`${cls} col-span-2`} />
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} title="Start Date" className={cls} />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} title="Closing Deadline (auto-closes after this date)" className={cls} />
            <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="Max Capacity (optional)" className={cls} />
            <input type="number" min="1" max="20" value={maxPerUser} onChange={(e) => setMaxPerUser(e.target.value)} placeholder="Max Apps / User (3)" title="Max applications per user account" className={cls} />
          </div>
          <button type="submit" disabled={saving} className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#062E2B] text-white text-xs font-bold hover:bg-[#0B4F4A] disabled:opacity-50">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5 text-[#FDE68A]" />} Create Itikaf Year
          </button>
        </form>

        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase text-gray-400">Configured Years ({seasons.length})</div>
          {seasons.map((s) => (
            <div key={s.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-gray-50/60 text-xs">
              <div>
                <div className="font-bold text-gray-900">{s.title} <span className="font-mono text-teal-700">({s.season_label})</span></div>
                <div className="text-[11px] text-gray-500">{s.registration_count} registered{s.max_capacity ? ` / ${s.max_capacity} max` : ""} • Limit {s.max_per_user ?? 3}/user{s.end_date ? ` • Closes ${s.end_date}` : ""}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => toggleOpen(s)} className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${s.is_open ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-gray-100 text-gray-500 border-gray-200"}`}>
                  {s.is_open ? "Open" : "Closed"}
                </button>
                <button onClick={() => remove(s)} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
