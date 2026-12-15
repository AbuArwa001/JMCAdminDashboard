import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import { toast } from "sonner";

export function useZakatWallet() {
  const [wallet, setWallet] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [disbursements, setDisbursements] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [rate, setRate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [txSearch, setTxSearch] = useState("");
  const [txStatus, setTxStatus] = useState("");
  const [txMethod, setTxMethod] = useState("");

  const fetchTransactions = useCallback(async (search = txSearch, status = txStatus, method = txMethod) => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      if (method) params.set("payment_method", method);
      const res = await api.get(`/api/v1/zakat/transactions?${params.toString()}`);
      setTransactions(res.data?.items || res.data || []);
    } catch {
      setTransactions([]);
    }
  }, [txSearch, txStatus, txMethod]);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const [wRes, dRes, nRes, bRes] = await Promise.allSettled([
        api.get("/api/v1/zakat/wallet"),
        api.get("/api/v1/zakat/disbursements"),
        api.get("/api/v1/zakat/nisab"),
        api.get("/api/v1/accounts/"),
      ]);
      if (wRes.status === "fulfilled") setWallet(wRes.value.data);
      if (dRes.status === "fulfilled") setDisbursements(dRes.value.data || []);
      if (nRes.status === "fulfilled") setRate(nRes.value.data);
      if (bRes.status === "fulfilled") setBankAccounts(bRes.value.data || []);
      await fetchTransactions(txSearch, txStatus, txMethod);
    } finally {
      setLoading(false);
    }
  }, [fetchTransactions, txSearch, txStatus, txMethod]);

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    if (!loading) fetchTransactions(txSearch, txStatus, txMethod);
  }, [txSearch, txStatus, txMethod]);

  const saveNisab = async (data: any) => {
    setIsSubmitting(true);
    try {
      await api.patch("/api/v1/zakat/nisab", {
        gold_price_per_gram: Number(data.gold_price_per_gram),
        silver_price_per_gram: Number(data.silver_price_per_gram),
        currency: data.currency || "KES",
      });
      toast.success("Nisab rates updated and synced to mobile calculator.");
      await fetchAll();
    } catch {
      toast.error("Failed to update Nisab rates.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveWalletConfig = async (cfg: any) => {
    setIsSubmitting(true);
    try {
      await api.put("/api/v1/zakat/wallet/config", {
        paybill_number: cfg.paybill_number || null,
        account_reference: cfg.account_reference || "JamiaZakat",
        bank_account_id: cfg.bank_account_id || null,
        annual_target: Number(cfg.annual_target || 0),
        notes: cfg.notes || null,
      });
      toast.success("Zakat Wallet configuration saved.");
      await fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to update wallet configuration.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyCashZakat = async (txId: string) => {
    if (!confirm("Confirm cash Zakat receipt at Banda Street Treasury and mark Completed?")) return;
    setIsSubmitting(true);
    try {
      await api.post(`/api/v1/zakat/transactions/${txId}/verify-cash`);
      toast.success("Zakat cash pledge verified & credited to Zakat Wallet.");
      await fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to verify cash pledge.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const createDisbursement = async (payload: any) => {
    setIsSubmitting(true);
    try {
      await api.post("/api/v1/zakat/disbursements", {
        ...payload,
        amount: Number(payload.amount),
      });
      toast.success("Zakat Asnaf disbursement recorded.");
      await fetchAll();
      return true;
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to record disbursement.");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteDisbursement = async (id: string) => {
    if (!confirm("Remove this disbursement record from Zakat Wallet?")) return;
    setIsSubmitting(true);
    try {
      await api.delete(`/api/v1/zakat/disbursements/${id}`);
      toast.success("Disbursement entry deleted.");
      await fetchAll();
    } catch {
      toast.error("Failed to delete disbursement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    wallet,
    transactions,
    disbursements,
    bankAccounts,
    rate,
    loading,
    isSubmitting,
    txSearch,
    setTxSearch,
    txStatus,
    setTxStatus,
    txMethod,
    setTxMethod,
    fetchAll,
    saveNisab,
    saveWalletConfig,
    verifyCashZakat,
    createDisbursement,
    deleteDisbursement,
  };
}
