import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import { getNairobiDateInput } from "@/lib/utils/hijri";

export function usePrayerTimes() {
  const [cities, setCities] = useState<any[]>([]);
  const [overrides, setOverrides] = useState<any[]>([]);
  const [settings, setSettings] = useState({
    calculation_method: "MUSLIM_WORLD_LEAGUE",
    hijri_day_offset: 0,
    hijri_rollover_at_maghrib: true,
  });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewCityId, setPreviewCityId] = useState<number | "">("");
  const [previewDate, setPreviewDate] = useState(getNairobiDateInput());
  const [previewData, setPreviewData] = useState<any>(null);

  const loadPreviewFor = useCallback(async (cityId: number | "", targetDate: string) => {
    if (!targetDate) return;
    try {
      const q = cityId ? `city=${cityId}&date=${targetDate}` : `date=${targetDate}`;
      const res = await api.get(`/api/v1/prayer-times/?${q}`);
      setPreviewData(res.data);
    } catch {
      setPreviewData(null);
    }
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [c, s, o] = await Promise.allSettled([
        api.get("/api/v1/prayer-times/cities/"),
        api.get("/api/v1/prayer-times/settings/"),
        api.get("/api/v1/prayer-times/overrides/"),
      ]);
      let pickedCityId: number | "" = previewCityId;
      if (c.status === "fulfilled") {
        const list = c.value.data?.results || c.value.data || [];
        setCities(list);
        if (!pickedCityId && list.length > 0) {
          const nairobi = list.find((x: any) => String(x.name || "").toLowerCase() === "nairobi");
          pickedCityId = (nairobi || list[0]).id;
          setPreviewCityId(pickedCityId);
        }
      }
      if (s.status === "fulfilled" && s.value.data) {
        setSettings({
          calculation_method: s.value.data.calculation_method || "MUSLIM_WORLD_LEAGUE",
          hijri_day_offset: Number(s.value.data.hijri_day_offset ?? 0),
          hijri_rollover_at_maghrib: s.value.data.hijri_rollover_at_maghrib ?? true,
        });
      }
      if (o.status === "fulfilled") setOverrides(o.value.data?.results || o.value.data || []);
      await loadPreviewFor(pickedCityId, previewDate);
    } finally {
      setLoading(false);
    }
  }, [loadPreviewFor, previewCityId, previewDate]);

  useEffect(() => {
    fetchData();
  }, []);

  const loadPreview = () => loadPreviewFor(previewCityId, previewDate);

  const toggleCityActive = async (city: any) => {
    await api.patch(`/api/v1/prayer-times/cities/${city.id}/`, { is_active: !city.is_active });
    fetchData();
  };

  const deleteOverride = async (id: number) => {
    if (!confirm("Remove this override?")) return;
    await api.delete(`/api/v1/prayer-times/overrides/${id}/`);
    fetchData();
  };

  return {
    cities, overrides, settings, setSettings, loading, isSubmitting, setIsSubmitting,
    previewCityId, setPreviewCityId, previewDate, setPreviewDate, previewData,
    fetchData, loadPreview, toggleCityActive, deleteOverride,
  };
}
