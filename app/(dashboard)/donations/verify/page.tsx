"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ReceiptVerifierView } from "@/components/verification/ReceiptVerifierView";

function DashboardVerifyContent() {
  const searchParams = useSearchParams();
  const initialRef = searchParams.get("ref") || searchParams.get("id") || "";

  return <ReceiptVerifierView initialRef={initialRef} />;
}

export default function DashboardVerifyReceiptPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/donations" className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Verify Donation Receipt</h1>
          <p className="text-xs text-gray-500">Scan QR code or search reference to authenticate transaction</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
        <Suspense fallback={<div className="py-12 text-center text-xs text-gray-400">Loading scanner...</div>}>
          <DashboardVerifyContent />
        </Suspense>
      </div>
    </div>
  );
}
