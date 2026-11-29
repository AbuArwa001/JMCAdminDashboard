"use client";

import { useState, useEffect } from "react";
import { AlertCircle, QrCode } from "lucide-react";
import { verifyReceiptCode, VerifiedReceipt } from "@/lib/services/receipt-verifier";
import { QrCameraScanner } from "./QrCameraScanner";
import { ReceiptManualLookup } from "./ReceiptManualLookup";
import { ReceiptVerificationCard } from "./ReceiptVerificationCard";

interface Props {
  initialRef?: string;
}

export function ReceiptVerifierView({ initialRef }: Props) {
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<VerifiedReceipt | null>(null);
  const [notFound, setNotFound] = useState(false);

  const handleVerify = async (queryText: string) => {
    let code = queryText.trim();
    try {
      if (code.startsWith("http")) {
        const url = new URL(code);
        code = url.searchParams.get("ref") || url.searchParams.get("id") || code;
      }
    } catch (_) {}

    setLoading(true);
    setNotFound(false);
    setReceipt(null);
    const result = await verifyReceiptCode(code);
    setLoading(false);
    if (result) setReceipt(result);
    else setNotFound(true);
  };

  useEffect(() => {
    if (initialRef) handleVerify(initialRef);
  }, [initialRef]);

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
          <QrCode className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight" style={{ fontFamily: "var(--font-cinzel), serif" }}>
          Receipt Verification Portal
        </h1>
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          Scan the QR code on any official Jamia Mosque receipt or enter the transaction reference below to verify authenticity.
        </p>
      </div>

      <QrCameraScanner onScanSuccess={handleVerify} />
      <ReceiptManualLookup isLoading={loading} onSearch={handleVerify} />

      {loading && (
        <div className="p-8 text-center text-xs text-gray-400 animate-pulse">
          Querying central waqf transaction registry...
        </div>
      )}

      {notFound && (
        <div className="p-5 bg-rose-50 border border-rose-200 rounded-2xl text-center space-y-1.5 max-w-xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-rose-700 font-bold text-sm">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            Receipt Verification Failed
          </div>
          <p className="text-xs text-rose-600">
            No matching record found in the database. Please verify the code or QR scan.
          </p>
        </div>
      )}

      {receipt && <ReceiptVerificationCard receipt={receipt} />}
    </div>
  );
}
