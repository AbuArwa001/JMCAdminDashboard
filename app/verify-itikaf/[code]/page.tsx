"use client";

import { PublicHeader } from "@/components/legal/PublicHeader";
import { PublicFooter } from "@/components/legal/PublicFooter";
import { ItikafVerifierView } from "@/components/verification/ItikafVerifierView";

export default function VerifyItikafPassPage({ params }: { params: { code: string } }) {
  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col justify-between">
      <PublicHeader />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ItikafVerifierView initialCode={decodeURIComponent(params.code || "")} />
      </main>
      <PublicFooter />
    </div>
  );
}
