"use client";

import { useState } from "react";
import { Wallet, ReceiptText, HandCoins, Calculator } from "lucide-react";
import { TableSkeleton } from "@/components/ui/PremiumSkeletons";
import { ProcessingModal } from "@/components/ui/ProcessingModal";
import { useZakatWallet } from "@/hooks/use-zakat-wallet";
import { ZakatWalletOverview } from "@/components/community/ZakatWalletOverview";
import { ZakatTransactionsTab } from "@/components/community/ZakatTransactionsTab";
import { ZakatDisbursementsTab } from "@/components/community/ZakatDisbursementsTab";
import { ZakatNisabForm } from "@/components/community/ZakatNisabForm";

export default function ZakatSettingsPage() {
  const [activeTab, setActiveTab] = useState<"wallet" | "ledger" | "disbursements" | "nisab">("wallet");
  const {
    wallet, transactions, disbursements, bankAccounts, rate, loading, isSubmitting,
    txSearch, setTxSearch, txStatus, setTxStatus, txMethod, setTxMethod,
    saveNisab, saveWalletConfig, verifyCashZakat, createDisbursement, deleteDisbursement,
  } = useZakatWallet();

  if (loading) return <TableSkeleton />;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Zakat Wallet & Calculator</h1>
        <p className="text-gray-500 mt-1">Track ring-fenced Zakat al-Mal inflows, record 8-Asnaf disbursements, verify Zakat cash pledges, and manage Nisab rates.</p>
      </div>

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-6 overflow-x-auto">
          <button onClick={() => setActiveTab("wallet")} className={`whitespace-nowrap pb-3.5 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${activeTab === "wallet" ? "border-amber-500 text-amber-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            <Wallet className="w-4 h-4" /> Zakat Wallet
          </button>
          <button onClick={() => setActiveTab("ledger")} className={`whitespace-nowrap pb-3.5 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${activeTab === "ledger" ? "border-amber-500 text-amber-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            <ReceiptText className="w-4 h-4" /> Zakat Ledger ({transactions.length})
          </button>
          <button onClick={() => setActiveTab("disbursements")} className={`whitespace-nowrap pb-3.5 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${activeTab === "disbursements" ? "border-amber-500 text-amber-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            <HandCoins className="w-4 h-4" /> Asnaf Disbursements ({disbursements.length})
          </button>
          <button onClick={() => setActiveTab("nisab")} className={`whitespace-nowrap pb-3.5 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${activeTab === "nisab" ? "border-amber-500 text-amber-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            <Calculator className="w-4 h-4" /> Nisab Calculator Rates
          </button>
        </nav>
      </div>

      {activeTab === "wallet" && (
        <ZakatWalletOverview
          wallet={wallet}
          bankAccounts={bankAccounts}
          isSubmitting={isSubmitting}
          onSaveConfig={saveWalletConfig}
        />
      )}

      {activeTab === "ledger" && (
        <ZakatTransactionsTab
          transactions={transactions}
          search={txSearch}
          setSearch={setTxSearch}
          statusFilter={txStatus}
          setStatusFilter={setTxStatus}
          methodFilter={txMethod}
          setMethodFilter={setTxMethod}
          onVerifyCash={verifyCashZakat}
        />
      )}

      {activeTab === "disbursements" && (
        <ZakatDisbursementsTab
          disbursements={disbursements}
          asnafCategories={wallet?.asnaf_categories}
          availableBalance={Number(wallet?.available_balance || 0)}
          isSubmitting={isSubmitting}
          onCreate={createDisbursement}
          onDelete={deleteDisbursement}
        />
      )}

      {activeTab === "nisab" && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-3xl">
          <ZakatNisabForm rate={rate} onSave={saveNisab} isSubmitting={isSubmitting} />
        </div>
      )}

      <ProcessingModal isOpen={isSubmitting} />
    </div>
  );
}
