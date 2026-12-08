"use client";

import { useState } from "react";
import jsPDF from "jspdf";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Download, X, Check } from "lucide-react";
import { detectImgFormat, generateQrDataUrl, loadLogoDataUrl } from "@/lib/itikaf-assets";

interface Props {
  open: boolean;
  seasonLabel: string;
  onClose: () => void;
}

export function ItikafQrPosterModal({ open, seasonLabel, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  if (!open) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "https://donations.jamiamosque.co.ke";
  const formUrl = `${origin}/itikaf-register`;

  const copyLink = () => {
    navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadPosterPdf = async () => {
    setDownloading(true);
    try {
      const [logo, qr] = await Promise.all([loadLogoDataUrl(), generateQrDataUrl(formUrl)]);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.setFillColor(6, 46, 43); doc.rect(0, 0, 210, 297, "F");
      doc.setDrawColor(201, 147, 53); doc.setLineWidth(1.5); doc.roundedRect(10, 10, 190, 277, 6, 6, "S");
      if (logo) { try { doc.setFillColor(255, 255, 255); doc.roundedRect(85, 22, 40, 40, 6, 6, "F"); doc.addImage(logo, detectImgFormat(logo), 89, 26, 32, 32); } catch {} }
      doc.setTextColor(201, 147, 53); doc.setFont("helvetica", "bold"); doc.setFontSize(12);
      doc.text("JAMIA MOSQUE COMMITTEE | NAIROBI", 105, 76, { align: "center" });
      doc.setTextColor(255, 255, 255); doc.setFontSize(28);
      doc.text(`ITIKAF CONNECT ${seasonLabel || "1447/2026"}`, 105, 92, { align: "center" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(13); doc.setTextColor(209, 250, 229);
      doc.text("Scan the QR Code below to register online & receive your Digital Pass", 105, 104, { align: "center" });
      doc.setFillColor(255, 255, 255); doc.roundedRect(50, 118, 110, 110, 8, 8, "F");
      doc.addImage(qr, "PNG", 57, 125, 96, 96);
      doc.setFillColor(201, 147, 53); doc.roundedRect(35, 240, 140, 14, 4, 4, "F");
      doc.setTextColor(6, 46, 43); doc.setFont("helvetica", "bold"); doc.setFontSize(12);
      doc.text("NO APP REQUIRED  |  REGISTER IN 60 SECONDS", 105, 249, { align: "center" });
      doc.setTextColor(203, 213, 225); doc.setFont("helvetica", "normal"); doc.setFontSize(10);
      doc.text(formUrl, 105, 270, { align: "center" });
      doc.save(`Jamia_Itikaf_Registration_QR_Poster_${(seasonLabel || "1447-2026").replace(/\//g, "-")}.pdf`);
    } finally { setDownloading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-md p-6 space-y-5 text-center">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-gray-900">Itikaf Public Registration QR</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#062E2B] to-[#0B4F4A] border-2 border-[#C99335]/70 space-y-3">
          <div className="text-[10px] font-bold tracking-widest text-[#C99335] uppercase">Scan to Register Without App</div>
          <div className="inline-block bg-white p-3 rounded-2xl shadow-lg"><QRCodeSVG value={formUrl} size={180} fgColor="#062E2B" level="H" /></div>
          <div className="text-xs text-teal-100 font-mono break-all">{formUrl}</div>
        </div>
        <div className="flex gap-2">
          <button onClick={copyLink} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 inline-flex items-center justify-center gap-1.5 hover:bg-gray-50">
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />} {copied ? "Copied!" : "Copy Link"}
          </button>
          <button onClick={downloadPosterPdf} disabled={downloading} className="flex-1 py-2.5 rounded-xl bg-[#062E2B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#0B4F4A] disabled:opacity-50">
            <Download className="w-4 h-4 text-[#FDE68A]" /> {downloading ? "Building..." : "A4 QR Poster (PDF)"}
          </button>
        </div>
      </div>
    </div>
  );
}
