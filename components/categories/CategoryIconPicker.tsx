"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { CATEGORY_ICONS } from "./category-icons";

export { CATEGORY_ICONS } from "./category-icons";

interface Props {
  selectedIcon?: string;
  color?: string;
  onSelect: (iconKey: string) => void;
}

export function CategoryIconPicker({ selectedIcon, color = "#006838", onSelect }: Props) {
  const [search, setSearch] = useState("");

  const filtered = CATEGORY_ICONS.filter(
    (i) => i.label.toLowerCase().includes(search.toLowerCase()) || i.key.includes(search.toLowerCase())
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="form-label mb-0">Category Icon <span className="text-gray-400 font-normal">({CATEGORY_ICONS.length} available)</span></label>
        {selectedIcon && (
          <button type="button" onClick={() => onSelect("")} className="text-[11px] text-gray-400 hover:text-rose-500">
            Clear icon
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search icons (e.g. food, water, orphan, masjid)..."
          className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-500"
        />
      </div>

      <div className="max-h-52 overflow-y-auto p-2 bg-gray-50/60 rounded-xl border border-gray-200 grid grid-cols-5 sm:grid-cols-6 gap-2">
        {filtered.map(({ key, label, icon: IconComp }) => {
          const isSelected = selectedIcon === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              title={label}
              className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                isSelected ? "border-sky-500 ring-2 ring-sky-500/20 shadow-sm" : "border-gray-200/80 bg-white hover:border-gray-300"
              }`}
              style={{ backgroundColor: isSelected ? `${color}18` : undefined }}
            >
              <IconComp className="w-4 h-4 shrink-0" style={{ color: isSelected ? color : "#6b7280" }} />
              <span className="text-[9.5px] text-gray-600 truncate max-w-full text-center leading-tight">
                {label}
              </span>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full py-4 text-center text-xs text-gray-400">No matching icons found</div>
        )}
      </div>
    </div>
  );
}
