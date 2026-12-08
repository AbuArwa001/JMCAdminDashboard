"use client";

import { PublicHeader } from "@/components/legal/PublicHeader";
import { PublicFooter } from "@/components/legal/PublicFooter";
import { PublicItikafForm } from "@/components/itikaf/PublicItikafForm";

export default function PublicItikafRegisterPage() {
  return (
    <div className="min-h-screen bg-gray-50/70 flex flex-col justify-between">
      <PublicHeader />
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <PublicItikafForm />
      </main>
      <PublicFooter />
    </div>
  );
}
