import { useState } from "react";
import { Plus, Edit, Trash, Music, Star, Power, ExternalLink } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";

interface Props {
  reciters: any[];
  onRefresh: () => void;
  onDelete: (id: number) => void;
  onToggleActive: (r: any) => void;
  onSetDefault: (r: any) => void;
  isSubmitting: boolean;
  setIsSubmitting: (b: boolean) => void;
}

const STREAM_PRESETS = [
  { label: "Mishary Alafasy (128kbps)", url: "https://everyayah.com/data/Alafasy_128kbps/" },
  { label: "Abdul Basit Murattal (192kbps)", url: "https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/" },
  { label: "Al-Husary (128kbps)", url: "https://everyayah.com/data/Husary_128kbps/" },
  { label: "Maher Al Muaiqly (128kbps)", url: "https://everyayah.com/data/MaherAlMuaiqly128kbps/" },
  { label: "Al-Minshawi Murattal (128kbps)", url: "https://everyayah.com/data/Minshawy_Murattal_128kbps/" },
];

export function QuranRecitersTab({
  reciters,
  onRefresh,
  onDelete,
  onToggleActive,
  onSetDefault,
  isSubmitting,
  setIsSubmitting,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [form, setForm] = useState<{
    id?: number;
    name: string;
    code: string;
    style: string;
    server_url: string;
    bio: string;
    photo: string;
    is_active: boolean;
    is_default: boolean;
    sort_order: number;
  }>({
    name: "",
    code: "",
    style: "Murattal",
    server_url: "",
    bio: "",
    photo: "",
    is_active: true,
    is_default: false,
    sort_order: 0,
  });

  const openNew = () => {
    setPhotoFile(null);
    setForm({
      name: "",
      code: "",
      style: "Murattal",
      server_url: "",
      bio: "",
      photo: "",
      is_active: true,
      is_default: false,
      sort_order: reciters.length + 1,
    });
    setShowForm(true);
  };

  const openEdit = (r: any) => {
    setPhotoFile(null);
    setForm({
      id: r.id,
      name: r.name || "",
      code: r.code || "",
      style: r.style || "Murattal",
      server_url: r.server_url || "",
      bio: r.bio || "",
      photo: r.photo || "",
      is_active: r.is_active !== false,
      is_default: Boolean(r.is_default),
      sort_order: Number(r.sort_order || 0),
    });
    setShowForm(true);
  };

  const saveReciter = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("code", form.code);
      fd.append("style", form.style);
      fd.append("server_url", form.server_url);
      fd.append("bio", form.bio);
      fd.append("photo", form.photo);
      fd.append("is_active", String(form.is_active));
      fd.append("is_default", String(form.is_default));
      fd.append("sort_order", String(form.sort_order));
      if (photoFile) fd.append("photo_file", photoFile);

      const cfg = { headers: { "Content-Type": "multipart/form-data" } };
      if (form.id) await api.put(`/api/v1/quran/reciters/${form.id}/`, fd, cfg);
      else await api.post("/api/v1/quran/reciters/", fd, cfg);
      toast.success(form.id ? "Reciter updated." : "Reciter added.");
      setShowForm(false);
      onRefresh();
    } catch {
      toast.error("Failed to save reciter.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Reciters / Qaris ({reciters.length})</h2>
          <p className="text-xs text-gray-500">Enable, reorder, upload portrait photos, or configure streaming sources for mobile Qaris.</p>
        </div>
        <button onClick={openNew} className="px-4 py-2 bg-amber-600 text-white rounded-lg font-medium flex items-center gap-2 hover:bg-amber-700 w-fit">
          <Plus className="w-4 h-4" /> Add Reciter
        </button>
      </div>

      {showForm && (
        <form onSubmit={saveReciter} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">{form.id ? "Edit Reciter" : "New Reciter"}</h3>
            <span className="text-xs text-gray-400">Synced live to mobile Quran audio bar</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Full Name *</label>
              <input required type="text" className="w-full p-2 border rounded-lg text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Mishary Rashid Alafasy" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Qari Code / ID</label>
              <input type="text" className="w-full p-2 border rounded-lg text-sm font-mono" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. afs" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Recitation Style</label>
              <select className="w-full p-2 border rounded-lg text-sm bg-white" value={form.style} onChange={(e) => setForm({ ...form, style: e.target.value })}>
                <option value="Murattal">Murattal (Measured)</option>
                <option value="Mujawwad">Mujawwad (Melodic)</option>
                <option value="Hadr">Hadr (Fast Review)</option>
                <option value="Muallim">Muallim (Teaching)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold uppercase text-gray-600">EveryAyah / Ayah Audio Stream Base URL</label>
              <select
                className="text-xs border rounded px-2 py-0.5 text-amber-700 bg-amber-50"
                value=""
                onChange={(e) => { if (e.target.value) setForm({ ...form, server_url: e.target.value }); }}
              >
                <option value="">Insert preset server...</option>
                {STREAM_PRESETS.map((p) => (<option key={p.url} value={p.url}>{p.label}</option>))}
              </select>
            </div>
            <input type="url" placeholder="https://everyayah.com/data/Alafasy_128kbps/" className="w-full p-2 border rounded-lg text-sm font-mono" value={form.server_url} onChange={(e) => setForm({ ...form, server_url: e.target.value })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Upload Portrait Photo (S3)</label>
              <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="w-full p-1.5 border rounded-lg text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Or Photo URL</label>
              <input type="url" placeholder="https://..." className="w-full p-2 border rounded-lg text-sm" value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Biography</label>
            <textarea rows={2} className="w-full p-2 border rounded-lg text-sm" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="accent-emerald-600" />
              Active in Mobile App
            </label>
            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input type="checkbox" checked={form.is_default} onChange={(e) => setForm({ ...form, is_default: e.target.checked })} className="accent-amber-600" />
              Set as Default Qari
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500">Order:</span>
              <input type="number" className="w-16 p-1 border rounded text-xs" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-500 text-sm" disabled={isSubmitting}>Cancel</button>
            <button type="submit" disabled={isSubmitting} className="bg-amber-600 hover:bg-amber-700 text-white rounded-lg px-6 py-2 text-sm font-semibold">Save Reciter</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reciters.map((r) => (
          <div key={r.id} className={`bg-white rounded-xl shadow-sm border overflow-hidden relative group flex flex-col transition ${r.is_active === false ? "opacity-65 border-gray-200" : "border-gray-100"}`}>
            <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
              {r.is_default && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center gap-1 shadow">
                  <Star className="w-3 h-3 fill-white" /> Default
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shadow ${r.is_active !== false ? "bg-emerald-600 text-white" : "bg-gray-700 text-gray-200"}`}>
                {r.is_active !== false ? "Active" : "Disabled"}
              </span>
            </div>

            <div className="absolute top-2 right-2 flex gap-1 bg-white/95 p-1 rounded-lg shadow z-10">
              <button onClick={() => onSetDefault(r)} title="Set as Default Qari" className={`p-1.5 rounded hover:bg-amber-50 ${r.is_default ? "text-amber-600" : "text-gray-400 hover:text-amber-600"}`}>
                <Star className={`w-4 h-4 ${r.is_default ? "fill-amber-500" : ""}`} />
              </button>
              <button onClick={() => onToggleActive(r)} title={r.is_active !== false ? "Disable Qari" : "Enable Qari"} className={`p-1.5 rounded hover:bg-emerald-50 ${r.is_active !== false ? "text-emerald-600" : "text-gray-400"}`}>
                <Power className="w-4 h-4" />
              </button>
              <button onClick={() => openEdit(r)} title="Edit Qari" className="p-1.5 rounded hover:bg-amber-50 text-gray-500 hover:text-amber-600">
                <Edit className="w-4 h-4" />
              </button>
              <button onClick={() => onDelete(r.id)} title="Delete Qari" className="p-1.5 rounded hover:bg-red-50 text-gray-500 hover:text-red-600">
                <Trash className="w-4 h-4" />
              </button>
            </div>

            <div className="h-40 bg-gradient-to-br from-[#1a1512] via-[#2d2520] to-[#004d29] relative flex items-center justify-center overflow-hidden">
              {r.photo ? (
                <img src={r.photo} alt={r.name} className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center text-amber-300">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center mb-1.5">
                    <Music className="w-6 h-6 text-[#c99335]" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200/80">{r.style || "Murattal"}</span>
                </div>
              )}
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-base text-slate-900 truncate">{r.name}</h3>
                  {r.code && <span className="text-[10px] font-mono px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">{r.code}</span>}
                </div>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{r.bio || "Authentic Quranic recitation"}</p>
              </div>
              {r.server_url && (
                <div className="pt-2 border-t border-gray-100 flex items-center gap-1 text-[11px] text-emerald-700 font-mono truncate">
                  <ExternalLink className="w-3 h-3 shrink-0" />
                  <span className="truncate">{r.server_url}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
