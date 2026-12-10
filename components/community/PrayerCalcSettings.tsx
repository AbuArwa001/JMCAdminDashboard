"use client";

import api from "@/lib/api";
import { toast } from "sonner";
import { Moon, Minus, Plus, RotateCcw } from "lucide-react";
import { previewHijriDate } from "@/lib/utils/hijri";

const METHODS = [
  "MUSLIM_WORLD_LEAGUE", "ISLAMIC_SOCIETY_OF_NORTH_AMERICA", "EGYPTIAN",
  "UMM_AL_QURA", "KARACHI", "TEHRAN", "SHIA"
];

export interface PrayerSettingsState {
  calculation_method: string;
  hijri_day_offset: number;
  hijri_rollover_at_maghrib: boolean;
}

interface Props {
  settings: PrayerSettingsState;
  onSettingsChange: (s: PrayerSettingsState) => void;
  onRefreshPreview: () => void;
}

export function PrayerCalcSettings({ settings, onSettingsChange, onRefreshPreview }: Props) {
  const offset = settings.hijri_day_offset ?? 0;
  const rollover = settings.hijri_rollover_at_maghrib ?? true;

  const saveSettings = async () => {
    try {
      await api.put("/api/v1/prayer-times/settings/", {
        calculation_method: settings.calculation_method,
        hijri_day_offset: offset,
        hijri_rollover_at_maghrib: rollover,
      });
      toast.success("Prayer & Hijri calendar settings saved — mobile apps updated.");
      onRefreshPreview();
    } catch { toast.error("Failed to save settings."); }
  };

  const nudge = (delta: number) => {
    onSettingsChange({ ...settings, hijri_day_offset: Math.max(-3, Math.min(3, offset + delta)) });
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Prayer & Official Hijri Calendar</h2>
        <p className="text-xs text-gray-500 mt-0.5">Adjust the Hijri date immediately after Hilal Committee moon sighting announcements.</p>
      </div>

      <div className="p-4 rounded-xl bg-emerald-950 text-white space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5" /> Live App Hijri Date
          </span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-emerald-200">
            Offset: {offset > 0 ? `+${offset}` : offset} day{Math.abs(offset) === 1 ? "" : "s"}
          </span>
        </div>
        <div className="text-xl font-bold tracking-tight">{previewHijriDate(offset, rollover)}</div>
        <div className="flex items-center gap-2 pt-1">
          <button type="button" onClick={() => nudge(-1)} disabled={offset <= -3} className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold flex items-center gap-1">
            <Minus className="w-3.5 h-3.5" /> -1 Day
          </button>
          <button type="button" onClick={() => onSettingsChange({ ...settings, hijri_day_offset: 0 })} className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1">
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
          <button type="button" onClick={() => nudge(1)} disabled={offset >= 3} className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-emerald-950 disabled:opacity-40 text-xs font-bold flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> +1 Day
          </button>
        </div>
        <label className="flex items-center gap-2 text-xs text-emerald-100/90 pt-1 cursor-pointer">
          <input type="checkbox" checked={rollover} onChange={(e) => onSettingsChange({ ...settings, hijri_rollover_at_maghrib: e.target.checked })} className="rounded accent-amber-400" />
          Advance Hijri date automatically at Maghrib (sunset)
        </label>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Prayer Calculation Method</label>
        <select className="w-full p-2.5 text-sm border rounded-lg focus:ring-amber-500" value={settings.calculation_method} onChange={(e) => onSettingsChange({ ...settings, calculation_method: e.target.value })}>
          {METHODS.map((m) => (<option key={m} value={m}>{m.replace(/_/g, " ")}</option>))}
        </select>
      </div>

      <button onClick={saveSettings} className="w-full px-4 py-2.5 bg-amber-600 text-white rounded-lg text-sm font-semibold hover:bg-amber-700 transition">
        Save Settings
      </button>
    </div>
  );
}
