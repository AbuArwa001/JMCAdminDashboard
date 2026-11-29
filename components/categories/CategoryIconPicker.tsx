"use client";

import {
  Heart,
  GraduationCap,
  Landmark,
  Activity,
  Users,
  Droplets,
  BookOpen,
  Radio,
  LucideIcon,
} from "lucide-react";

export const CATEGORY_ICONS: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "heart", label: "Heart", icon: Heart },
  { key: "school", label: "Education", icon: GraduationCap },
  { key: "mosque", label: "Masjid", icon: Landmark },
  { key: "medical", label: "Medical", icon: Activity },
  { key: "users", label: "Community", icon: Users },
  { key: "water", label: "Water", icon: Droplets },
  { key: "book", label: "Knowledge", icon: BookOpen },
  { key: "media", label: "Media", icon: Radio },
];

interface Props {
  selectedIcon?: string;
  color?: string;
  onSelect: (iconKey: string) => void;
}

export function CategoryIconPicker({ selectedIcon, color = "#006838", onSelect }: Props) {
  return (
    <div>
      <label className="form-label block mb-2">
        Category Icon <span className="text-gray-400 font-normal">(Optional)</span>
      </label>
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
        {CATEGORY_ICONS.map(({ key, label, icon: IconComponent }) => {
          const isSelected = selectedIcon === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              title={label}
              className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                isSelected
                  ? "border-sky-500 shadow-sm ring-2 ring-sky-500/20"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
              style={{
                backgroundColor: isSelected ? `${color}18` : undefined,
              }}
            >
              <IconComponent
                className="w-4 h-4"
                style={{ color: isSelected ? color : "#6b7280" }}
              />
              <span className="text-[10px] text-gray-500 truncate max-w-full">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
