"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Search, ShieldAlert, ShieldCheck } from "lucide-react";

interface VerifyResult {
  valid: boolean;
  registration_code: string;
  season_label: string;
  full_name: string;
  id_number: string;
  residential_area: string;
  status: string;
  passport_photo_url: string;
  created_at?: string;
}

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_RENDER_API_URL ||
  process.env.RENDER_API_URL ||
  "https://donations-api.jamiamosque.co.ke"
).replace(/\/$/, "");

export function ItikafVerifierView({ initialCode = "" }: { initialCode?: string }) {
  const [query, setQuery] = useState(initialCode);
  const [data, setData] = useState<VerifyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const verify = async (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code) return;
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/itikaf/verify/${encodeURIComponent(code)}`);
      if (!res.ok) throw new Error("No Jamia Mosque Itikaf pass matches this code.");
      setData(await res.json());
    } catch (e: any) {
      setError(e?.message || "Unable to verify pass right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (initialCode) verify(initialCode); }, [initialCode]);

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-bold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" /> Official Public Verification Portal
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Verify Itikaf Connect Pass</h1>
        <p className="text-xs sm:text-sm text-gray-500">Enter a participant pass code or scan any Jamia Mosque Itikaf QR card</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); verify(query); }} className="flex gap-2 bg-white p-2 rounded-2xl shadow-sm border border-gray-200">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter Pass Code (e.g. ITK-1447-A49FE)" className="w-full pl-9 pr-3 py-2.5 text-sm font-mono uppercase focus:outline-none" />
        </div>
        <button type="submit" disabled={loading || !query.trim()} className="px-5 py-2.5 rounded-xl bg-[#062E2B] text-white text-xs font-bold hover:bg-[#0B4F4A] disabled:opacity-40">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify"}
        </button>
      </form>

      {loading && <div className="py-10 text-center text-xs text-gray-500 flex flex-col items-center gap-2"><Loader2 className="w-6 h-6 animate-spin text-teal-700" /> Authenticating pass with Jamia Mosque registry...</div>}

      {error && (
        <div className="p-6 rounded-2xl bg-white border border-rose-200 shadow-sm text-center space-y-2">
          <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" />
          <div className="font-bold text-gray-900">Verification Failed</div>
          <p className="text-xs text-gray-500">{error}</p>
        </div>
      )}

      {data && (
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-2 border-[#C99335]/60">
          <div className="bg-gradient-to-r from-[#062E2B] to-[#0F766E] p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="Jamia Mosque" className="w-11 h-11 rounded-xl bg-white p-1 object-contain" />
              <div>
                <div className="text-[10px] font-bold tracking-widest text-[#C99335] uppercase">Jamia Mosque Committee • Nairobi</div>
                <div className="text-white font-bold text-base">Itikaf Pass • {data.season_label}</div>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${data.valid ? "bg-emerald-400/20 text-emerald-200 border border-emerald-400/50" : "bg-amber-400/20 text-amber-200 border border-amber-400/50"}`}>{data.status}</span>
          </div>
          <div className="p-6 space-y-4">
            <div className={`flex items-center gap-2 p-3 rounded-2xl border text-xs font-bold ${data.valid ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-amber-50 border-amber-200 text-amber-800"}`}>
              {data.valid ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />}
              <span>{data.valid ? "AUTHENTICATED OFFICIAL JAMIA MOSQUE ITIKAF PARTICIPANT" : `REGISTRATION STATUS: ${data.status.toUpperCase()} (PENDING APPROVAL)`}</span>
            </div>
            <div className="flex items-center gap-4">
              <img src={data.passport_photo_url} alt={data.full_name} className="w-20 h-24 rounded-2xl object-cover border-2 border-[#C99335] bg-gray-100 shrink-0" />
              <div className="space-y-1 text-xs">
                <div className="font-mono font-bold text-teal-700">{data.registration_code}</div>
                <div className="text-lg font-extrabold text-gray-900">{data.full_name}</div>
                <div className="text-gray-600">National ID / Passport: <b>{data.id_number}</b></div>
                <div className="text-gray-600">Residential Area: <b>{data.residential_area}</b></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
