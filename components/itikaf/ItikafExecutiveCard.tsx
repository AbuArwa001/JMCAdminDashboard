"use client";

import { QRCodeSVG } from "qrcode.react";
import { ItikafRegistration } from "@/lib/services/itikaf";
import { getItikafVerifyUrl } from "@/lib/itikaf-assets";

export function ItikafExecutiveCard({ reg }: { reg: ItikafRegistration }) {
  const verifyUrl = getItikafVerifyUrl(reg.registration_code);
  return (
    <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#062E2B] via-[#0B4F4A] to-[#041E1C] border-2 border-[#C99335]/70 shadow-xl text-white">
      <div className="px-4 py-3 bg-black/20 border-b border-[#C99335]/40 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <img src="/logo.png" alt="Jamia Mosque" className="w-9 h-9 rounded-lg bg-white p-0.5 object-contain" />
          <div>
            <div className="text-[9px] font-bold tracking-widest text-[#C99335] uppercase">Jamia Mosque Committee • Nairobi</div>
            <div className="text-xs font-extrabold tracking-wide">OFFICIAL ITIKAF PASS • {reg.season_label}</div>
          </div>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#C99335]/20 text-[#FDE68A] border border-[#C99335]/60 uppercase">{reg.status}</span>
      </div>

      <div className="p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <img src={reg.passport_photo_url} alt={reg.full_name} className="w-16 h-20 rounded-xl object-cover border-2 border-[#C99335] bg-white/10 shrink-0" />
          <div className="min-w-0 space-y-1">
            <div className="text-base font-extrabold truncate">{reg.full_name}</div>
            <div className="font-mono text-xs font-bold text-teal-300">{reg.registration_code}</div>
            <div className="text-[11px] text-white/80">ID: {reg.id_number}</div>
            <div className="text-[11px] text-white/70 truncate">Area: {reg.residential_area}</div>
          </div>
        </div>
        <div className="bg-white p-1.5 rounded-xl shrink-0 shadow-md flex flex-col items-center">
          <QRCodeSVG value={verifyUrl} size={68} fgColor="#062E2B" />
          <span className="text-[7px] font-extrabold text-[#062E2B] tracking-wider mt-0.5">SCAN VERIFY</span>
        </div>
      </div>

      <div className="px-4 py-1.5 bg-[#C99335] text-[#062E2B] text-[9.5px] font-extrabold tracking-wider text-center uppercase">
        Official Spiritual Retreat Participant • Non-Transferable
      </div>
    </div>
  );
}
