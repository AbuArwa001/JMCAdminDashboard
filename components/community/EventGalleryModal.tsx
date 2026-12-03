"use client";

import { useRef, useState } from "react";
import { Trash2, Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { getMediaUrl } from "@/lib/media-utils";

interface Props {
  event: any;
  onClose: () => void;
  onRefresh: () => void;
}

export function EventGalleryModal({ event, onClose, onRefresh }: Props) {
  const [currentEvent, setCurrentEvent] = useState(event);
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const reloadEvent = async () => {
    const updated = (await api.get(`/api/v1/events/${currentEvent.id}/`)).data;
    setCurrentEvent(updated);
    onRefresh();
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!files.length || !currentEvent) return;
    setUploading(true);
    try {
      for (const f of files) {
        const data = new FormData();
        data.append("event_id", String(currentEvent.id));
        data.append("image", f);
        if (caption.trim()) data.append("caption", caption.trim());
        await api.post("/api/v1/events/images/", data);
      }
      setFiles([]);
      setCaption("");
      if (inputRef.current) inputRef.current.value = "";
      await reloadEvent();
      toast.success(`Uploaded ${files.length} photo${files.length > 1 ? "s" : ""}`);
    } catch {
      toast.error("Failed to upload gallery image(s)");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await api.delete(`/api/v1/events/images/${id}/`);
      await reloadEvent();
      toast.success("Photo removed");
    } catch {
      toast.error("Failed to remove photo");
    } finally {
      setDeletingId(null);
    }
  };

  const images = currentEvent.gallery_images || [];

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="w-5 h-5 text-amber-600" />
            <div>
              <h2 className="text-lg font-bold text-gray-900">Event Gallery ({images.length})</h2>
              <p className="text-xs text-gray-500">{currentEvent.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          <form onSubmit={handleUpload} className="bg-amber-50/50 p-4 rounded-xl border border-amber-200/60 flex flex-col md:flex-row items-stretch md:items-end gap-3">
            <div className="flex-1"><label className="block text-xs font-semibold text-gray-700 mb-1">Select Photos (multiple allowed)</label><input ref={inputRef} required multiple type="file" accept="image/*" className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white" onChange={(e) => setFiles(Array.from(e.target.files || []))} /></div>
            <div className="flex-1"><label className="block text-xs font-semibold text-gray-700 mb-1">Caption (Optional)</label><input type="text" className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="e.g. Opening Dua" /></div>
            <button type="submit" disabled={uploading || !files.length} className="px-4 py-2 bg-amber-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-amber-700 disabled:opacity-50">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} {uploading ? "Uploading..." : `Upload${files.length > 1 ? ` (${files.length})` : ""}`}
            </button>
          </form>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((img: any) => (
              <div key={img.id} className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex flex-col">
                <button onClick={() => handleDelete(img.id)} disabled={deletingId === img.id} className="absolute top-2 right-2 z-10 p-1.5 bg-white/90 rounded-lg text-red-600 shadow hover:bg-red-50">
                  {deletingId === img.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                </button>
                <div className="aspect-video w-full overflow-hidden bg-gray-100"><img src={getMediaUrl(img.image)} alt={img.caption || "Gallery"} className="w-full h-full object-cover" /></div>
                {img.caption && <div className="px-2.5 py-1.5 text-xs text-gray-600 truncate bg-white border-t border-gray-100">{img.caption}</div>}
              </div>
            ))}
            {images.length === 0 && <div className="col-span-full py-12 text-center text-gray-400 text-sm">No gallery photos uploaded yet.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
