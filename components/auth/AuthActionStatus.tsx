import Link from "next/link";
import { Loader2, CheckCircle2, AlertTriangle, ArrowRight, ShieldAlert } from "lucide-react";

export function AuthActionLoading({ label = "Processing Security Request..." }: { label?: string }) {
  return (
    <div className="py-12 flex flex-col items-center justify-center space-y-3">
      <Loader2 className="w-8 h-8 animate-spin text-[#c99335]" />
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
    </div>
  );
}

export function AuthActionError({ message }: { message: string }) {
  return (
    <div className="space-y-4">
      <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-center space-y-2">
        <AlertTriangle className="w-8 h-8 mx-auto text-rose-600" />
        <h3 className="font-bold text-sm">Action Link Invalid or Expired</h3>
        <p className="text-xs font-medium leading-relaxed">{message}</p>
      </div>
      <Link href="/login" className="w-full py-3 bg-[#1a1512] hover:bg-[#2d2520] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2">
        Return to Portal Login <ArrowRight className="w-4 h-4 text-[#c99335]" />
      </Link>
    </div>
  );
}

interface SuccessProps {
  title: string;
  description: string;
  email?: string | null;
  onSendReset?: () => void;
  resetSent?: boolean;
  sendingReset?: boolean;
}

export function AuthActionSuccess({ title, description, email, onSendReset, resetSent, sendingReset }: SuccessProps) {
  return (
    <div className="space-y-4">
      <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center space-y-2">
        <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-600" />
        <h3 className="font-bold text-sm">{title}</h3>
        <p className="text-xs text-emerald-700 leading-relaxed">{description}</p>
        {email && <p className="text-xs font-semibold text-emerald-900 pt-1">{email}</p>}
      </div>

      {onSendReset && !resetSent && (
        <button
          type="button"
          onClick={onSendReset}
          disabled={sendingReset}
          className="w-full py-3 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2"
        >
          {sendingReset ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4 text-amber-600" />}
          Secure Account: Send Password Reset Email
        </button>
      )}

      {resetSent && (
        <p className="text-center text-xs font-semibold text-emerald-700 bg-emerald-50 py-2 px-3 rounded-lg border border-emerald-200">
          Password reset instructions sent to {email}.
        </p>
      )}

      <Link href="/login" className="w-full py-3 bg-[#1a1512] hover:bg-[#2d2520] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2">
        Proceed to Portal Login <ArrowRight className="w-4 h-4 text-[#c99335]" />
      </Link>
    </div>
  );
}
