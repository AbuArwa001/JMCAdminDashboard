import { Eye, Clock } from "lucide-react";

const PRAYERS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

function to12h(hhmm?: string): string {
  if (!hhmm || !hhmm.includes(":")) return "--:--";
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
  previewCityId: number | "";
  previewDate: string;
  previewData: any;
  onCityChange: (id: number) => void;
  onDateChange: (d: string) => void;
  onLoad: () => void;
}

export function PrayerLivePreview({
  cities, previewCityId, previewDate, previewData, onCityChange, onDateChange, onLoad,
}: Props) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold flex items-center gap-2"><Eye className="w-5 h-5 text-amber-600" /> Live App Schedule Preview</h2>
        {previewData?.server_clock_eat && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Clock className="w-3.5 h-3.5" /> Nairobi Server: {previewData.server_clock_eat}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <select className="flex-1 min-w-[140px] p-2 border rounded-lg text-sm focus:ring-amber-500 bg-white" value={previewCityId} onChange={(e) => onCityChange(Number(e.target.value))}>
          <option value="">Select City...</option>
          {cities.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
        </select>
        <input type="date" className="flex-1 min-w-[140px] p-2 border rounded-lg text-sm focus:ring-amber-500" value={previewDate} onChange={(e) => onDateChange(e.target.value)} />
        <button onClick={onLoad} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800">Load</button>
      </div>
      {previewData ? (
        <div className="space-y-3">
          {previewData.hijri_date && (
            <div className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200/70 rounded-lg px-3 py-2 flex items-center justify-between">
              <span>{previewData.city} • {previewData.date}</span>
              <span>{previewData.hijri_date}</span>
            </div>
          )}
          <div className="grid grid-cols-3 gap-3">
            {PRAYERS.map((p) => (
              <div key={p} className="bg-slate-50 p-3 rounded-lg border border-gray-200 text-center">
                <div className="text-[11px] text-gray-500 uppercase font-bold tracking-wider">{p}</div>
                <div className="text-base font-bold text-gray-900 mt-1">{to12h(previewData[p])}</div>
                <div className="text-[11px] text-gray-400 font-mono">{previewData[p] || "--:--"}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-6 text-gray-500 text-sm">Select a city and date to preview calculated times.</div>
      )}
    </div>
  );
}
