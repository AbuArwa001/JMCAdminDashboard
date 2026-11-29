import api from "../api";

export interface VerifiedReceipt {
  id: string;
  campaign_name?: string;
  donation_title?: string;
  amount: number;
  payment_method: string;
  payment_status: string;
  transaction_reference?: string;
  mpesa_receipt?: string;
  donated_at: string;
  user_name?: string;
  account_name?: string;
}

export async function verifyReceiptCode(query: string): Promise<VerifiedReceipt | null> {
  if (!query || !query.trim()) return null;
  const clean = query.trim();

  // Try direct verify endpoint first
  try {
    const res = await api.get<VerifiedReceipt>(`api/v1/transactions/verify/${encodeURIComponent(clean)}`);
    if (res.data && res.data.id) return res.data;
  } catch (_) {}

  // Fallback to search endpoint
  try {
    const searchRes = await api.get<any>(`api/v1/transactions/?search=${encodeURIComponent(clean)}`);
    const list: VerifiedReceipt[] = Array.isArray(searchRes.data)
      ? searchRes.data
      : (searchRes.data?.results || []);
    if (list.length > 0) return list[0];
  } catch (_) {}

  // Fallback by direct UUID if valid
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean)) {
    try {
      const idRes = await api.get<VerifiedReceipt>(`api/v1/transactions/${clean}/`);
      if (idRes.data && idRes.data.id) return idRes.data;
    } catch (_) {}
  }

  return null;
}
