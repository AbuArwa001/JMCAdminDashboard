"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Upload } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";

interface Props {
  onScanSuccess: (decodedText: string) => void;
}

export function QrCameraScanner({ onScanSuccess }: Props) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startScanner = async () => {
    setError(null);
    try {
      const scanner = new Html5Qrcode("qr-reader-container");
      scannerRef.current = scanner;
      setIsScanning(true);
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          stopScanner();
          onScanSuccess(decodedText);
        },
        () => {}
      );
    } catch (err: any) {
      setError(err?.message || "Camera access denied or unavailable.");
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && isScanning) {
      try { await scannerRef.current.stop(); } catch (_) {}
      try { scannerRef.current.clear(); } catch (_) {}
      scannerRef.current = null;
      setIsScanning(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const scanner = new Html5Qrcode("qr-file-dummy");
      const res = await scanner.scanFile(file, true);
      onScanSuccess(res);
      scanner.clear();
    } catch (_) {
      setError("Could not read QR code from the selected image.");
    }
  };

  useEffect(() => () => { stopScanner(); }, []);

  return (
    <div className="space-y-4">
      <div id="qr-reader-container" className={`overflow-hidden rounded-2xl bg-black ${isScanning ? "block min-h-[260px]" : "hidden"}`} />
      <div id="qr-file-dummy" className="hidden" />

      {error && <p className="text-xs text-rose-500 bg-rose-50 p-2.5 rounded-lg text-center">{error}</p>}

      <div className="flex items-center gap-3 justify-center">
        {!isScanning ? (
          <button type="button" onClick={startScanner} className="btn-primary gap-2">
            <Camera className="w-4 h-4" /> Start Camera Scanner
          </button>
        ) : (
          <button type="button" onClick={stopScanner} className="btn-secondary gap-2 text-rose-600 border-rose-200">
            <CameraOff className="w-4 h-4" /> Stop Camera
          </button>
        )}
        <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-secondary gap-2">
          <Upload className="w-4 h-4" /> Scan QR Image
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
      </div>
    </div>
  );
}
