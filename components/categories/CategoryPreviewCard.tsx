import { CATEGORY_ICONS } from "./CategoryIconPicker";

interface Props {
  name: string;
  color: string;
  icon?: string;
}

export function CategoryPreviewCard({ name, color, icon }: Props) {
  const IconComp = CATEGORY_ICONS.find((i) => i.key === icon)?.icon;

  return (
    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
      <p className="form-label mb-2">Mobile Preview</p>
      <div className="flex items-center gap-3">
        {IconComp ? (
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
            style={{ backgroundColor: color }}
          >
            <IconComp className="w-5 h-5 text-white" />
          </div>
        ) : (
          <div className="w-1.5 h-10 rounded-full" style={{ backgroundColor: color }} />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-gray-900 truncate">{name || "Category Name"}</p>
          <p className="text-xs text-gray-400 mt-0.5">Donation fund category</p>
        </div>
        <span
          className="px-3 py-1 text-xs font-bold rounded-full text-white shrink-0"
          style={{ backgroundColor: color }}
        >
          Sample
        </span>
      </div>
    </div>
  );
}
