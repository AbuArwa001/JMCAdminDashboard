import { useState } from "react";
import { BookOpen, Headphones, Sparkles, Check } from "lucide-react";
import { QuranSettingsState } from "@/hooks/use-quran-page";
import { SURAH_NAMES } from "@/lib/constants/surahs";

interface Props {
  settings: QuranSettingsState;
  reciters: any[];
  isSaving: boolean;
  onSave: (s: QuranSettingsState) => void;
}

export function QuranControlsTab({ settings, reciters, isSaving, onSave }: Props) {
  const [form, setForm] = useState<QuranSettingsState>(settings);

  const toggle = (key: keyof QuranSettingsState) => {
    setForm((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700"><BookOpen className="w-5 h-5" /></div>
            <div>
              <h3 className="font-bold text-gray-900">Reading Experience Defaults</h3>
              <p className="text-xs text-gray-500">Control default Mushaf layout and reader modes in the mobile app.</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">Default Reading View Mode</label>
            <select
              className="w-full p-2.5 border rounded-lg text-sm bg-white"
              value={form.default_view_mode}
              onChange={(e) => setForm({ ...form, default_view_mode: e.target.value })}
            >
              <option value="realMushaf">Printed Madani Mushaf (Page-by-Page)</option>
              <option value="digitalText">Flowing Digital Text (Adjustable Size)</option>
            </select>
          </div>

          <div>
            <label className="flex items-center justify-between text-xs font-bold uppercase text-gray-600 mb-1.5">
              <span>Default Arabic Font Size</span>
              <span className="text-amber-700 font-mono">{form.default_font_size} pt</span>
            </label>
            <input
              type="range"
              min={16}
              max={36}
              step={1}
              value={form.default_font_size}
              onChange={(e) => setForm({ ...form, default_font_size: Number(e.target.value) })}
              className="w-full accent-amber-600"
            />
          </div>

          <div className="space-y-2.5 pt-2 border-t border-gray-100">
            <label className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer">
              <div>
                <div className="text-sm font-semibold text-gray-800">Enable Printed Madani Mushaf Mode</div>
                <div className="text-xs text-gray-500">Allows users to read in classic page-aligned Mushaf layout.</div>
              </div>
              <input type="checkbox" checked={form.enable_mushaf_mode} onChange={() => toggle("enable_mushaf_mode")} className="w-4 h-4 accent-emerald-600" />
            </label>
            <label className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer">
              <div>
                <div className="text-sm font-semibold text-gray-800">Enable Flowing Digital Text Mode</div>
                <div className="text-xs text-gray-500">Allows continuous scrollable Arabic & English translation.</div>
              </div>
              <input type="checkbox" checked={form.enable_flowing_mode} onChange={() => toggle("enable_flowing_mode")} className="w-4 h-4 accent-emerald-600" />
            </label>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700"><Headphones className="w-5 h-5" /></div>
            <div>
              <h3 className="font-bold text-gray-900">Recitation & Featured Surah</h3>
              <p className="text-xs text-gray-500">Choose default Qari, audio permissions, and weekly spotlight Surah.</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">Default App Qari (Reciter)</label>
            <select
              className="w-full p-2.5 border rounded-lg text-sm bg-white"
              value={form.default_reciter_id || ""}
              onChange={(e) => setForm({ ...form, default_reciter_id: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">Auto-select First Active Qari</option>
              {reciters.filter((r) => r.is_active !== false).map((r) => (
                <option key={r.id} value={r.id}>{r.name} {r.style ? `(${r.style})` : ""}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer">
              <input type="checkbox" checked={form.enable_audio_playback} onChange={() => toggle("enable_audio_playback")} className="w-4 h-4 accent-amber-600" />
              <div>
                <div className="text-xs font-bold text-gray-800">Audio Streaming</div>
                <div className="text-[11px] text-gray-500">Show player in Mushaf</div>
              </div>
            </label>
            <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer">
              <input type="checkbox" checked={form.enable_audio_downloads} onChange={() => toggle("enable_audio_downloads")} className="w-4 h-4 accent-amber-600" />
              <div>
                <div className="text-xs font-bold text-gray-800">Offline Downloads</div>
                <div className="text-[11px] text-gray-500">Allow Surah caching</div>
              </div>
            </label>
          </div>

          <div className="pt-2 border-t border-gray-100 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-gray-600">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Spotlight / Weekly Featured Surah
            </div>
            <select
              className="w-full p-2.5 border rounded-lg text-sm bg-white"
              value={form.featured_surah_number}
              onChange={(e) => setForm({ ...form, featured_surah_number: Number(e.target.value) })}
            >
              {SURAH_NAMES.map((name, idx) => (
                <option key={idx + 1} value={idx + 1}>{idx + 1}. Surah {name}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="e.g. Recommended reading for Jummah"
              className="w-full p-2.5 border rounded-lg text-sm"
              value={form.featured_note}
              onChange={(e) => setForm({ ...form, featured_note: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold text-sm flex items-center gap-2 disabled:opacity-50 shadow-sm"
        >
          <Check className="w-4 h-4" /> {isSaving ? "Saving Controls..." : "Save & Sync Quran Controls"}
        </button>
      </div>
    </form>
  );
}
