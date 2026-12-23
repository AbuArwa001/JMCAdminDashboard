import { useState, useEffect } from "react";
import { Plus, Trash, X, Repeat } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { getNairobiDateInput } from "@/lib/utils/hijri";

const PRAYERS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

function to12h(hhmm?: string): string {
  if (!hhmm || !hhmm.includes(":")) return hhmm || "--:--";
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

interface Props {
  cities: any[];
  overrides: any[];
  onRefresh: () => void;
  onDelete: (id: number) => void;
  isSubmitting: boolean;
  setIsSubmitting: (b: boolean) => void;
}

export function PrayerOverridesSection({
  cities, overrides, onRefresh, onDelete, isSubmitting, setIsSubmitting,
}: Props) {
  const defaultCityId = (cities.find((c) => String(c.name || "").toLowerCase() === "nairobi") || cities[0])?.id || 0;
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    city_id: defaultCityId,
    date: getNairobiDateInput(),
    prayer_name: "dhuhr",
    overridden_time: "13:15",
    reason: "",
    is_daily: true,
  });

  useEffect(() => {
    if (!form.city_id && defaultCityId) {
      setForm((f) => ({ ...f, city_id: defaultCityId }));
    }
  }, [defaultCityId, form.city_id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post("/api/v1/prayer-times/overrides/", {
        ...form,
        overridden_time: form.overridden_time.length === 5 ? `${form.overridden_time}:00` : form.overridden_time,
        reason: form.reason.trim() || (form.is_daily ? "Jamia Mosque standing schedule" : "Manual override"),
      });
      toast.success(form.is_daily ? "Standing daily prayer time saved — synced to app." : "Date override saved.");
      setShowForm(false);
      onRefresh();
    } catch {
      toast.error("Failed to save prayer time override.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Dashboard Prayer Times & Overrides</h2>
          <p className="text-xs text-gray-500 mt-0.5">Set standing daily mosque times or single-date overrides synced live to all phones.</p>
        </div>
        <button
          onClick={() => {
            setForm((f) => ({ ...f, city_id: f.city_id || defaultCityId, date: getNairobiDateInput() }));
            setShowForm(true);
          }}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 font-semibold text-xs shrink-0"
        >
          <Plus className="w-4 h-4" /> Set Time
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-4 relative">
          <button type="button" onClick={() => setShowForm(false)} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setForm({ ...form, is_daily: true })}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition ${form.is_daily ? "bg-emerald-700 text-white border-emerald-700" : "bg-white text-gray-600 border-gray-200"}`}
            >
              <Repeat className="w-3.5 h-3.5" /> Every Day (Standing Time)
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, is_daily: false })}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${!form.is_daily ? "bg-amber-600 text-white border-amber-600" : "bg-white text-gray-600 border-gray-200"}`}
            >
              Specific Date Only
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">City</label>
              <select required className="w-full p-2 border rounded-lg text-sm bg-white" value={form.city_id} onChange={(e) => setForm({ ...form, city_id: Number(e.target.value) })}>
                <option value={0}>Select City</option>
                {cities.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
              </select>
            </div>
            {!form.is_daily && (
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Date</label>
                <input required type="date" className="w-full p-2 border rounded-lg text-sm bg-white" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Prayer</label>
              <select required className="w-full p-2 border rounded-lg text-sm bg-white capitalize" value={form.prayer_name} onChange={(e) => setForm({ ...form, prayer_name: e.target.value })}>
                {PRAYERS.map((p) => (<option key={p} value={p}>{p}</option>))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Time (EAT)</label>
              <input required type="time" className="w-full p-2 border rounded-lg text-sm bg-white" value={form.overridden_time} onChange={(e) => setForm({ ...form, overridden_time: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Note / Reason (optional)</label>
              <input type="text" placeholder="e.g. Jamia Mosque standard Jamaat / Adhan time" className="w-full p-2 border rounded-lg text-sm bg-white" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs text-gray-600 font-semibold" disabled={isSubmitting}>Cancel</button>
            <button type="submit" disabled={isSubmitting} className="bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold px-5 py-2">Save Schedule</button>
          </div>
        </form>
      )}

      <div className="overflow-hidden border border-gray-200 rounded-xl">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <tbody className="bg-white divide-y divide-gray-100">
            {overrides.map((ov) => (
              <tr key={ov.id} className="hover:bg-slate-50/70">
                <td className="px-3.5 py-2.5">
                  <div className="flex items-center gap-2 font-semibold text-gray-900">
                    <span>{cities.find((c) => c.id === ov.city_id)?.name || ov.city_id}</span>
                    {ov.is_daily ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <Repeat className="w-2.5 h-2.5" /> Daily
                      </span>
                    ) : (
                      <span className="text-xs font-normal text-gray-500">{ov.date}</span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5 capitalize">
                    {ov.prayer_name}: <span className="font-bold text-amber-700">{to12h(ov.overridden_time)}</span>
                  </div>
                </td>
                <td className="px-3.5 py-2.5 text-xs text-gray-500">{ov.reason || "—"}</td>
                <td className="px-3.5 py-2.5 text-right">
                  <button onClick={() => onDelete(ov.id)} className="text-red-500 hover:text-red-700 p-1"><Trash className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {overrides.length === 0 && (
              <tr><td colSpan={3} className="px-3 py-6 text-center text-xs text-gray-500">No overrides set. Using calculated schedule.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
