import { CheckCircle2, ShieldCheck, Building2, Calendar, CreditCard, Hash } from "lucide-react";
import { VerifiedReceipt } from "@/lib/services/receipt-verifier";

interface Props {
  receipt: VerifiedReceipt;
}

export function ReceiptVerificationCard({ receipt }: Props) {
  const cause = receipt.campaign_name || receipt.donation_title || receipt.account_name || "General Waqf Fund";
  const dateFormatted = new Date(receipt.donated_at).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
  });

  return (
    <div className="bg-white rounded-3xl border-2 border-emerald-500/30 shadow-xl overflow-hidden max-w-xl mx-auto">
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-900 p-6 text-white text-center relative">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full border border-white/20 text-xs font-semibold tracking-wider text-amber-300 uppercase mb-2">
          <ShieldCheck className="w-4 h-4 text-emerald-300" />
          Official Verified Receipt
        </div>
        <h2 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-cinzel), serif" }}>
          Jamia Mosque Committee
        </h2>
        <p className="text-[11px] text-emerald-200 mt-0.5">Waqf & Charitable Trust Verification Registry</p>
      </div>

      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100">
          <div>
            <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Amount Contributed</p>
            <p className="text-2xl font-black text-gray-900 font-mono mt-0.5">KES {Number(receipt.amount).toLocaleString()}</p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-sm">
            <CheckCircle2 className="w-4 h-4" /> {receipt.payment_status || "Completed"}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
            <span className="text-gray-400 font-medium flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-gray-400" /> Donation Cause</span>
            <p className="font-bold text-gray-900 leading-snug">{cause}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
            <span className="text-gray-400 font-medium flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-gray-400" /> Date & Time</span>
            <p className="font-bold text-gray-900 font-mono">{dateFormatted}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
            <span className="text-gray-400 font-medium flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-gray-400" /> Channel</span>
            <p className="font-bold text-gray-900">{receipt.payment_method} {receipt.mpesa_receipt ? `(${receipt.mpesa_receipt})` : ""}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
            <span className="text-gray-400 font-medium flex items-center gap-1.5"><Hash className="w-3.5 h-3.5 text-gray-400" /> Reference</span>
            <p className="font-mono text-gray-900 font-bold truncate">{receipt.transaction_reference || receipt.id}</p>
          </div>
        </div>

        <div className="text-center pt-2 border-t border-gray-100 text-[11px] text-gray-400">
          This digital document is cryptographically verified against the official Jamia Mosque Committee transaction registry.
        </div>
      </div>
    </div>
  );
}
