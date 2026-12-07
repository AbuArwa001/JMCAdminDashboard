"use client";

import { Archive, Sparkles } from "lucide-react";
import { BulkZipProgress } from "@/lib/itikaf-zip-export";

export function ItikafBulkProgressModal({ progress }: { progress: BulkZipProgress | null }) {
  if (!progress) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#062E2B] to-[#0B3B38] border-2 border-[#C99335]/60 p-6 text-white shadow-2xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#C99335]/20 border border-[#C99335]/50 flex items-center justify-center animate-pulse">
            <Archive className="w-6 h-6 text-[#FDE68A]" />
          </div>
          <div>
            <div className="text-[10px] font-bold tracking-widest text-[#C99335] uppercase flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Executive Dossier Packager
            </div>
            <h3 className="text-base font-extrabold">Building Approved ZIP Archive</h3>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-teal-200">{progress.completedDocs} of {progress.totalDocs} documents packaged</span>
            <span className="text-[#FDE68A]">{progress.percent}% • {progress.remainingPercent}% remaining</span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden border border-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C99335] via-[#F59E0B] to-[#14B8A6] transition-all duration-300 ease-out"
              style={{ width: `${Math.max(4, progress.percent)}%` }}
            />
          </div>
          <p className="text-[11px] text-white/75 truncate pt-1">{progress.currentLabel}</p>
        </div>
      </div>
    </div>
  );
}
