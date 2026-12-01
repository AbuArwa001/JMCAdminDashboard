import { useState, useEffect } from "react";
import { getCategories, deleteCategory, getTransactions, getDonationDrives } from "@/lib/api_data";
import { CategoryData } from "@/lib/data";
import { toast } from "sonner";

export interface CategoryGrowthStats {
  percentage: number;
  currentPeriod: number;
  previousPeriod: number;
}

const EMPTY_GROWTH: CategoryGrowthStats = { percentage: 0, currentPeriod: 0, previousPeriod: 0 };

export function useCategoriesPage() {
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [growth, setGrowth] = useState<CategoryGrowthStats>(EMPTY_GROWTH);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCats = async () => {
    try {
      setIsLoading(true);
      const [cats, txs, drives] = await Promise.all([
        getCategories().catch(() => []),
        getTransactions().catch(() => []),
        getDonationDrives().catch(() => []),
      ]);
      const driveMap = (drives || []).reduce((acc: any, d: any) => ({ ...acc, [d.id]: d }), {});
      const totals: Record<string, number> = {};
      const now = Date.now();
      const dayMs = 86_400_000;
      let currentPeriod = 0;
      let previousPeriod = 0;

      (txs || []).forEach((t: any) => {
        if (String(t.payment_status || "").toLowerCase() !== "completed") return;
        const amt = Number(t.amount) || 0;
        const donObj = t.donation && typeof t.donation === "object" ? t.donation : null;
        const drive = driveMap[t.donation_id || donObj?.id || t.donation];
        const cid = donObj?.category_id || donObj?.category || drive?.category_id || drive?.category;
        if (cid) totals[cid] = (totals[cid] || 0) + amt;

        const ts = new Date(t.completed_at || t.donated_at || t.created_at || 0).getTime();
        if (ts > 0) {
          const ageDays = (now - ts) / dayMs;
          if (ageDays >= 0 && ageDays <= 30) currentPeriod += amt;
          else if (ageDays > 30 && ageDays <= 60) previousPeriod += amt;
        }
      });

      const pct = previousPeriod > 0
        ? ((currentPeriod - previousPeriod) / previousPeriod) * 100
        : currentPeriod > 0 ? 100 : 0;

      setGrowth({ percentage: Number(pct.toFixed(1)), currentPeriod, previousPeriod });
      setCategories((cats || []).map((c: any) => ({ ...c, total_amount: totals[c.id] || Number(c.total_amount) || 0 })));
    } catch { toast.error("Failed to load categories"); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchCats(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      await deleteCategory(id);
      toast.success("Category deleted");
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch { toast.error("Failed to delete category"); }
  };

  return { categories, growth, isLoading, handleDelete, refresh: fetchCats };
}
