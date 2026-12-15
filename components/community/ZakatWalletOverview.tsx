import { useState, useEffect } from "react";
import { Wallet, ArrowDownLeft, ArrowUpRight, Clock, ShieldCheck, Users, Save } from "lucide-react";

interface Props {
  wallet: any;
  bankAccounts: any[];
  isSubmitting: boolean;
  onSaveConfig: (cfg: any) => void;
}

const fmtKES = (v: number) => `KES ${Number(v || 0).toLocaleString("en-KE", { maximumFractionDigits: 0 })}`;

export function ZakatWalletOverview({ wallet, bankAccounts, isSubmitting, onSaveConfig }: Props) {
  const [cfg, setCfg] = useState({
    paybill_number: wallet?.wallet_config?.paybill_number || "",
    account_reference: wallet?.wallet_config?.account_reference || "JamiaZakat",
    bank_account_id: wallet?.wallet_config?.bank_account_id || "",
    annual_target: wallet?.wallet_config?.annual_target || 0,
    notes: wallet?.wallet_config?.notes || "",
  });

  useEffect(() => {
    if (wallet?.wallet_config) {
      setCfg({
        paybill_number: wallet.wallet_config.paybill_number || "",
        account_reference: wallet.wallet_config.account_reference || "JamiaZakat",
        bank_account_id: wallet.wallet_config.bank_account_id || "",
        annual_target: wallet.wallet_config.annual_target || 0,
        notes: wallet.wallet_config.notes || "",
      });
    }
  }, [wallet]);

  const collected = Number(wallet?.total_collected || 0);
  const disbursed = Number(wallet?.total_disbursed || 0);
  const available = Number(wallet?.available_balance || 0);
  const pending = Number(wallet?.total_pending || 0);
  const byMethod = wallet?.by_method || [];
  const byAsnaf = wallet?.by_asnaf || [];
  const monthly = wallet?.monthly_trend || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl p-5 bg-gradient-to-br from-[#006838] to-[#004d29] text-white shadow-sm">
          <div className="flex items-center justify-between text-emerald-100 text-xs font-bold uppercase tracking-wider">
            <span>Available Zakat Balance</span>
            <Wallet className="w-4 h-4 text-amber-300" />
          </div>
          <div className="text-2xl font-bold mt-2">{fmtKES(available)}</div>
          <div className="text-xs text-emerald-100/80 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300" /> Ring-fenced Sharia Zakat Pool
          </div>
        </div>

        <div className="rounded-xl p-5 bg-white border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Zakat Collected</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-2">{fmtKES(collected)}</div>
          <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-amber-600" /> {wallet?.completed_count || 0} gifts from {wallet?.donor_count || 0} Muzakki
          </div>
        </div>

        <div className="rounded-xl p-5 bg-white border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase tracking-wider">
            <span>Disbursed to Asnaf</span>
            <ArrowUpRight className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-2">{fmtKES(disbursed)}</div>
          <div className="text-xs text-gray-500 mt-1">
            {collected > 0 ? `${Math.round((disbursed / collected) * 100)}% of collected fund allocated` : "No disbursements recorded yet"}
          </div>
        </div>

        <div className="rounded-xl p-5 bg-white border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase tracking-wider">
            <span>Pending Cash / STK</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-2">{fmtKES(pending)}</div>
          <div className="text-xs text-gray-500 mt-1">{wallet?.pending_count || 0} awaiting confirmation</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">Collection Channels</h3>
          {byMethod.length === 0 ? (
            <p className="text-xs text-gray-400 py-4">No completed Zakat contributions yet.</p>
          ) : (
            <div className="space-y-3">
              {byMethod.map((m: any) => {
                const pct = collected > 0 ? Math.min(100, Math.round((m.total / collected) * 100)) : 0;
                return (
                  <div key={m.method} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-700">
                      <span>{m.method} ({m.count})</span>
                      <span>{fmtKES(m.total)}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-3 border-t border-gray-100">
            <h4 className="text-xs font-bold uppercase text-gray-500 mb-2">6-Month Zakat Cashflow</h4>
            <div className="space-y-1.5">
              {monthly.map((row: any) => (
                <div key={row.ym} className="flex items-center justify-between text-xs">
                  <span className="text-gray-600 font-medium">{row.month}</span>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-emerald-700">+{Number(row.collected || 0).toLocaleString()}</span>
                    <span className="text-amber-700">-{Number(row.disbursed || 0).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-3">
          <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">8 Asnaf Allocation Tracker</h3>
          <div className="space-y-2.5">
            {byAsnaf.map((a: any) => {
              const pct = disbursed > 0 ? Math.round((a.total / disbursed) * 100) : 0;
              return (
                <div key={a.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-gray-700 truncate pr-2">{a.category}</span>
                    <span className="font-mono text-gray-900 shrink-0">{fmtKES(a.total)} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#c99335] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); onSaveConfig(cfg); }}
          className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-4"
        >
          <div>
            <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">Dedicated Zakat Account Setup</h3>
            <p className="text-xs text-gray-500 mt-0.5">Configure the Paybill reference & bank account receiving Zakat funds.</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">M-Pesa Paybill</label>
            <input type="text" className="w-full p-2 border rounded-lg text-sm font-mono" value={cfg.paybill_number} onChange={(e) => setCfg({ ...cfg, paybill_number: e.target.value })} placeholder="150770" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Account Reference</label>
            <input type="text" className="w-full p-2 border rounded-lg text-sm font-mono" value={cfg.account_reference} onChange={(e) => setCfg({ ...cfg, account_reference: e.target.value })} placeholder="JamiaZakat" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Linked Settlement Bank Account</label>
            <select className="w-full p-2 border rounded-lg text-sm bg-white" value={cfg.bank_account_id} onChange={(e) => setCfg({ ...cfg, bank_account_id: e.target.value })}>
              <option value="">Not linked yet</option>
              {bankAccounts.map((b: any) => (
                <option key={b.id} value={b.id}>{b.bank_name} — {b.account_number}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Annual Zakat Goal (KES)</label>
            <input type="number" className="w-full p-2 border rounded-lg text-sm" value={cfg.annual_target} onChange={(e) => setCfg({ ...cfg, annual_target: e.target.value })} />
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full py-2.5 bg-[#1a1512] hover:bg-[#2d2520] text-[#c99335] rounded-lg text-sm font-bold flex items-center justify-center gap-2">
            <Save className="w-4 h-4" /> Save Zakat Wallet Config
          </button>
        </form>
      </div>
    </div>
  );
}
