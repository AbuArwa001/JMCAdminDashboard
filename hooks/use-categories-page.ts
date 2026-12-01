import { useState, useEffect } from "react";
import { getCategories, deleteCategory, getTransactions, getDonationDrives } from "@/lib/api_data";
import { CategoryData } from "@/lib/data";
import { toast } from "sonner";

export function useCategoriesPage() {
  const [categories, setCategories] = useState<CategoryData[]>([]);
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
      (txs || []).forEach((t: any) => {
        if (String(t.payment_status || "").toLowerCase() === "completed") {
          const donObj = t.donation && typeof t.donation === "object" ? t.donation : null;
          const drive = driveMap[t.donation_id || donObj?.id || t.donation];
          const cid = donObj?.category_id || donObj?.category || drive?.category_id || drive?.category;
          if (cid) totals[cid] = (totals[cid] || 0) + (Number(t.amount) || 0);
        }
      });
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

  return { categories, isLoading, handleDelete, refresh: fetchCats };
}

