"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PublicHeader } from "@/components/legal/PublicHeader";
import { PublicFooter } from "@/components/legal/PublicFooter";
import { ReceiptVerifierView } from "@/components/verification/ReceiptVerifierView";

function VerifyContent() {
  const searchParams = useSearchParams();
  const initialRef = searchParams.get("ref") || searchParams.get("id") || "";

  return (
    <div className="py-8">
      <ReceiptVerifierView initialRef={initialRef} />
    </div>
  );
}

export default function VerifyReceiptPage() {
  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col justify-between">
      <PublicHeader />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Suspense fallback={<div className="py-12 text-center text-xs text-gray-400">Loading verification portal...</div>}>
          <VerifyContent />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
