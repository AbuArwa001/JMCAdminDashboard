"use client";

import { X, FileText, Copy, Image as ImageIcon, Maximize2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { QR_POSTER_FORMATS, getPosterFormat } from "@/lib/qr-poster-formats";
import { downloadQrPosterPdf } from "@/lib/qr-poster-pdf";
import { downloadQrPosterPng4k, downloadQrPosterSvg } from "@/lib/qr-poster-svg";

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  value: string;
  title: string;
}

const GROUPS = ["ISO A (Print)", "ISO B (Posters)", "Screens & Billboards"] as const;

export default function QRCodeModal({ isOpen, onClose, value, title }: QRCodeModalProps) {
  const [mounted, setMounted] = useState(false);
  const [formatId, setFormatId] = useState("a4");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const handleEsc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (isOpen) window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;
  const fmt = getPosterFormat(formatId);

  const handlePdf = () => {
    downloadQrPosterPdf(value, title, fmt);
    toast.success(`Downloaded ${fmt.label} Vector PDF`);
  };

  const handleSvg = () => {
    downloadQrPosterSvg(value, title, fmt);
    toast.success(`Downloaded infinite-resolution SVG (${fmt.id.toUpperCase()})`);
  };

  const handlePng = async () => {
    setBusy("png");
    try {
      await downloadQrPosterPng4k(value, title, fmt);
      toast.success(`Downloaded 4K PNG (${fmt.id.toUpperCase()})`);
    } catch { toast.error("Failed to render 4K PNG"); }
    finally { setBusy(null); }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative z-10 p-6 text-center">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-900">Donation QR Poster</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-5 h-5 text-gray-500" /></button>
        </div>

        <div className="bg-[#0A251D] p-5 rounded-2xl border-2 border-[#C99335]/60 mb-4 text-white">
          <div className="text-[10px] font-bold tracking-[0.2em] text-[#C99335] uppercase mb-2">Jamia Mosque Nairobi</div>
          <div className="bg-white p-3 rounded-xl inline-block border border-[#C99335]">
            <QRCodeSVG value={value} size={168} level="H" includeMargin fgColor="#0A251D" />
          </div>
          <div className="mt-3 text-[10px] font-bold tracking-widest text-[#C99335] uppercase">Scan to donate to</div>
          <div className="text-sm font-bold text-white leading-snug line-clamp-2 mt-0.5">{title}</div>
        </div>

        <div className="text-left mb-4">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Paper, Screen, or Billboard Size
          </label>
          <select value={formatId} onChange={(e) => setFormatId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#C99335]">
            {GROUPS.map((g) => (
              <optgroup key={g} label={g}>
                {QR_POSTER_FORMATS.filter((f) => f.group === g).map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="space-y-2.5">
          <button onClick={handlePdf} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#C99335] text-white font-bold text-xs rounded-xl hover:bg-[#b5832d] transition shadow-md">
            <FileText className="w-4 h-4" /> Download Full-Page Print PDF ({fmt.id.toUpperCase()})
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={handleSvg} className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#0A251D] text-[#FDE68A] font-bold text-xs rounded-xl hover:bg-[#0f362a] transition">
              <Maximize2 className="w-3.5 h-3.5" /> Vector SVG
            </button>
            <button disabled={busy === "png"} onClick={handlePng} className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-amber-50 text-amber-900 border border-amber-200 font-bold text-xs rounded-xl hover:bg-amber-100 transition disabled:opacity-50">
              <ImageIcon className="w-3.5 h-3.5" /> {busy === "png" ? "Rendering..." : "4K PNG"}
            </button>
          </div>
          <button onClick={() => { navigator.clipboard.writeText(value); toast.success("Link copied to clipboard"); }} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-100 transition border border-gray-200">
            <Copy className="w-3.5 h-3.5" /> Copy Deep Link
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
