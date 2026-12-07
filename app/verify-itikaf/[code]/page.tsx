"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ShieldAlert, Loader2 } from "lucide-react";

interface VerifyResult {
  valid: boolean;
  registration_code: string;
  season_label: string;
  full_name: string;
  id_number: string;
  residential_area: string;
  status: string;
  passport_photo_url: string;
}

export default function VerifyItikafPassPage({ params }: { params: { code: string } }) {
  const [data, setData] = useState<VerifyResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_API_URL || "https://donations-api.jamiamosque.co.ke";
    fetch(`${base.replace(/\/$/, "")}/api/v1/itikaf/verify/${encodeURIComponent(params.code)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [params.code]);

  return (
    <div className="min-h-screen bg-[#062E2B] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border-2 border-[#C99335]/60">
        <div className="bg-gradient-to-r from-[#062E2B] to-[#0F766E] p-5 flex items-center gap-3">
          <img src="/logo.png" alt="Jamia Mosque" className="w-12 h-12 rounded-xl bg-white p-1 object-contain" />
          <div>
            <div className="text-[10px] font-bold tracking-widest text-[#C99335] uppercase">Jamia Mosque Committee</div>
            <h1 className="text-white font-bold text-lg">Itikaf Pass Verification</h1>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-12 flex flex-col items-center gap-3 text-gray-500 text-sm">
              <Loader2 className="w-7 h-7 animate-spin text-teal-700" /> Verifying pass {params.code}...
            </div>
          ) : notFound || !data ? (
            <div className="py-10 text-center space-y-2">
              <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
              <h2 className="font-bold text-gray-900 text-lg">Pass Not Found</h2>
              <p className="text-xs text-gray-500">No Jamia Mosque Itikaf registration matches <b>{params.code}</b>.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className={`flex items-center gap-2 p-3 rounded-2xl border text-xs font-bold ${data.valid ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-amber-50 border-amber-200 text-amber-800"}`}>
                {data.valid ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <ShieldAlert className="w-5 h-5 text-amber-600" />}
                <span>{data.valid ? `VERIFIED OFFICIAL PARTICIPANT (${data.status.toUpperCase()})` : `STATUS: ${data.status.toUpperCase()} (NOT YET APPROVED)`}</span>
              </div>

              <div className="flex items-center gap-4">
                <img src={data.passport_photo_url} alt={data.full_name} className="w-20 h-20 rounded-2xl object-cover border-2 border-[#C99335]" />
                <div>
                  <div className="font-mono text-xs font-bold text-teal-700">{data.registration_code} • {data.season_label}</div>
                  <div className="text-lg font-extrabold text-gray-900">{data.full_name}</div>
                  <div className="text-xs text-gray-500">ID: {data.id_number} • {data.residential_area}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
