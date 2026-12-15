import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import { toast } from "sonner";

export interface QuranSettingsState {
  id?: number;
  default_reciter_id: number | null;
  default_view_mode: string;
  default_font_size: number;
  enable_audio_playback: boolean;
  enable_audio_downloads: boolean;
  enable_mushaf_mode: boolean;
  enable_flowing_mode: boolean;
  featured_surah_number: number;
  featured_note: string;
}

const DEFAULT_SETTINGS: QuranSettingsState = {
  default_reciter_id: null,
  default_view_mode: "realMushaf",
  default_font_size: 22,
  enable_audio_playback: true,
  enable_audio_downloads: true,
  enable_mushaf_mode: true,
  enable_flowing_mode: true,
  featured_surah_number: 18,
  featured_note: "Recommended reading: Surah Al-Kahf",
};

export function useQuranPage() {
  const [reciters, setReciters] = useState<any[]>([]);
  const [audios, setAudios] = useState<any[]>([]);
  const [settings, setSettings] = useState<QuranSettingsState>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"reciters" | "controls" | "audio">("reciters");
  const [isSubmittingReciter, setIsSubmittingReciter] = useState(false);
  const [isSubmittingAudio, setIsSubmittingAudio] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [r, a, s] = await Promise.allSettled([
        api.get("/api/v1/quran/reciters/"),
        api.get("/api/v1/quran/audio/"),
        api.get("/api/v1/quran/settings/"),
      ]);
      if (r.status === "fulfilled") setReciters(r.value.data?.results || r.value.data || []);
      if (a.status === "fulfilled") setAudios(a.value.data?.results || a.value.data || []);
      if (s.status === "fulfilled" && s.value.data) {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...s.value.data,
          featured_note: s.value.data.featured_note || "",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const deleteReciter = async (id: number) => {
    if (!confirm("Delete this reciter? All related Surah audio files will also be removed.")) return;
    try {
      await api.delete(`/api/v1/quran/reciters/${id}/`);
      toast.success("Reciter deleted.");
      fetchData();
    } catch {
      toast.error("Failed to delete reciter.");
    }
  };

  const toggleReciterActive = async (reciter: any) => {
    try {
      await api.patch(`/api/v1/quran/reciters/${reciter.id}/`, { is_active: !reciter.is_active });
      toast.success(`${reciter.name} ${reciter.is_active ? "disabled" : "enabled"} in app.`);
      fetchData();
    } catch {
      toast.error("Failed to update reciter status.");
    }
  };

  const setDefaultReciter = async (reciter: any) => {
    try {
      await api.patch(`/api/v1/quran/reciters/${reciter.id}/`, { is_default: true });
      toast.success(`${reciter.name} set as default Qari.`);
      fetchData();
    } catch {
      toast.error("Failed to set default Qari.");
    }
  };

  const deleteAudio = async (id: number) => {
    if (!confirm("Delete this Surah audio entry?")) return;
    try {
      await api.delete(`/api/v1/quran/audio/${id}/`);
      toast.success("Surah audio deleted.");
      fetchData();
    } catch {
      toast.error("Failed to delete audio entry.");
    }
  };

  const saveSettings = async (next: QuranSettingsState) => {
    setIsSavingSettings(true);
    try {
      const res = await api.put("/api/v1/quran/settings/", {
        default_reciter_id: next.default_reciter_id ? Number(next.default_reciter_id) : null,
        default_view_mode: next.default_view_mode,
        default_font_size: Number(next.default_font_size),
        enable_audio_playback: next.enable_audio_playback,
        enable_audio_downloads: next.enable_audio_downloads,
        enable_mushaf_mode: next.enable_mushaf_mode,
        enable_flowing_mode: next.enable_flowing_mode,
        featured_surah_number: Number(next.featured_surah_number),
        featured_note: next.featured_note,
      });
      setSettings({ ...DEFAULT_SETTINGS, ...res.data, featured_note: res.data?.featured_note || "" });
      toast.success("Quran app controls saved — synced to mobile.");
      fetchData();
    } catch {
      toast.error("Failed to save Quran controls.");
    } finally {
      setIsSavingSettings(false);
    }
  };

  return {
    reciters,
    audios,
    settings,
    setSettings,
    loading,
    activeTab,
    setActiveTab,
    isSubmittingReciter,
    setIsSubmittingReciter,
    isSubmittingAudio,
    setIsSubmittingAudio,
    isSavingSettings,
    fetchData,
    deleteReciter,
    toggleReciterActive,
    setDefaultReciter,
    deleteAudio,
    saveSettings,
  };
}
