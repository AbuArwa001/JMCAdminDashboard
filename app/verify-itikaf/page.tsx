"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PublicHeader } from "@/components/legal/PublicHeader";
import { PublicFooter } from "@/components/legal/PublicFooter";
import { ItikafVerifierView } from "@/components/verification/ItikafVerifierView";

function VerifyItikafContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || searchParams.get("ref") || "";
  return <ItikafVerifierView initialCode={initialCode} />;
}

export default function VerifyItikafIndexPage() {
  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col justify-between">
      <PublicHeader />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Suspense fallback={<div className="py-12 text-center text-xs text-gray-400">Loading verification portal...</div>}>
          <VerifyItikafContent />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
