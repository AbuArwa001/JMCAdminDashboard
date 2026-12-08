"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Smartphone, Copy, Check, Loader2 } from "lucide-react";
import { PublicHeader } from "@/components/legal/PublicHeader";
import { PublicFooter } from "@/components/legal/PublicFooter";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_RENDER_API_URL || process.env.RENDER_API_URL || "https://donations-api.jamiamosque.co.ke").replace(/\/$/, "");
const ANDROID_PKG = "com.khalfanathman.jamia_give";
const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PKG}`;

export default function SmartDonateLandingPage({ params }: { params: { id: string } }) {
  const [drive, setDrive] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const deepLink = `jamiamosque://donate/${params.id}`;
  const androidIntent = `intent://donate/${params.id}#Intent;scheme=jamiamosque;package=${ANDROID_PKG};S.browser_fallback_url=${encodeURIComponent(PLAY_STORE_URL)};end`;

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/donations/${encodeURIComponent(params.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setDrive)
      .catch(() => {})
      .finally(() => setLoading(false));

    // Attempt seamless app launch on mobile devices; if not installed, user stays on this campaign card
    if (typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent)) {
      window.location.href = androidIntent;
    }
  }, [params.id, androidIntent]);

  const pct = drive?.target_amount ? Math.min(100, Math.round(((Number(drive.collected_amount) || 0) / Number(drive.target_amount)) * 100)) : 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
      <PublicHeader />
      <main className="flex-1 max-w-lg w-full mx-auto px-4 py-10 flex items-center">
        <div className="w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-[#062E2B] to-[#0F766E] p-6 text-white flex items-center gap-3.5 border-b-2 border-[#C99335]">
            <img src="/logo.png" alt="Jamia Mosque" className="w-12 h-12 rounded-xl bg-white p-1 object-contain" />
            <div>
              <div className="text-[10px] font-bold tracking-widest text-[#C99335] uppercase">Jamia Mosque Nairobi</div>
              <h1 className="text-lg font-extrabold">{loading ? "Loading Campaign..." : (drive?.title || "Support Jamia Mosque")}</h1>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {loading ? (
              <div className="py-10 text-center text-xs text-gray-500 flex flex-col items-center gap-2"><Loader2 className="w-6 h-6 animate-spin text-teal-700" /> Connecting to Jamia Mosque...</div>
            ) : (
              <>
                {drive && (
                  <div className="space-y-3">
                    {drive.description && <p className="text-xs text-gray-600 line-clamp-3">{drive.description}</p>}
                    <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-teal-800">KES {(Number(drive.collected_amount) || 0).toLocaleString()} raised</span>
                        <span className="text-gray-500">Goal: KES {(Number(drive.target_amount) || 0).toLocaleString()} ({pct}%)</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-gray-200 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#0F766E] to-[#C99335]" style={{ width: `${pct}%` }} /></div>
                    </div>
                    {drive.paybill_number && (
                      <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                        <div><div className="text-[10px] font-bold text-emerald-700 uppercase">M-Pesa Paybill</div><div className="font-extrabold text-gray-900">Paybill {drive.paybill_number} • Acc: {drive.account_name}</div></div>
                        <button onClick={() => { navigator.clipboard.writeText(`${drive.paybill_number}`); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="p-2 rounded-lg bg-white border border-emerald-200 text-emerald-700">{copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}</button>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <a href={deepLink} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#062E2B] to-[#0F766E] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 hover:opacity-95">
                    <Smartphone className="w-4 h-4 text-[#FDE68A]" /> Open in Jamia Mosque App
                  </a>
                  <a href={PLAY_STORE_URL} target="_blank" rel="noreferrer" className="w-full py-3 rounded-xl bg-[#C99335] text-[#062E2B] text-xs font-extrabold inline-flex items-center justify-center gap-2 hover:opacity-95">
                    <ExternalLink className="w-4 h-4" /> Don&apos;t have the app? Get it on Google Play
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
