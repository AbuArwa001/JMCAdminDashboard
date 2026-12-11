"use client";

import { useState, useEffect } from "react";
import { Search, CheckCircle2, Loader2, Shield, User as UserIcon } from "lucide-react";
import { getStaffUsers, StaffUser } from "@/lib/rbac_api";

interface Props {
  selected: StaffUser | null;
  onSelect: (user: StaffUser) => void;
}

export function ExistingUserPicker({ selected, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const t = setTimeout(() => {
      setLoading(true);
      getStaffUsers("all", query.trim() || undefined)
        .then((res) => { if (active) setUsers(res); })
        .catch(() => { if (active) setUsers([]); })
        .finally(() => { if (active) setLoading(false); });
    }, 220);
    return () => { active = false; clearTimeout(t); };
  }, [query]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search all web & app users by name, email, or phone..."
          className="form-input pl-9 text-xs"
        />
      </div>

      <div className="max-h-56 overflow-y-auto rounded-2xl border border-gray-100 divide-y divide-gray-50 bg-gray-50/40">
        {loading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-gray-400">
            <Loader2 className="w-4 h-4 animate-spin text-[#c99335]" /> Loading registered users...
          </div>
        ) : users.length === 0 ? (
          <div className="py-8 text-center text-xs text-gray-400">
            No registered users matched &ldquo;{query}&rdquo;. Switch to <strong>Create New Staff</strong> to invite them.
          </div>
        ) : (
          users.map((u) => {
            const isSel = selected?.id === u.id;
            const initial = (u.full_name || u.email || "?")[0].toUpperCase();
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => onSelect(u)}
                className={`w-full text-left px-3.5 py-2.5 flex items-center gap-3 transition ${
                  isSel ? "bg-amber-50/90 ring-1 ring-inset ring-[#c99335]/40" : "hover:bg-white"
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  isSel ? "bg-[#c99335] text-white" : "bg-emerald-900/10 text-emerald-900"
                }`}>
                  {initial}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-gray-900 truncate">{u.full_name || u.username}</span>
                    {u.is_admin ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <Shield className="w-2.5 h-2.5" /> {u.role?.role_name || "Staff"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-gray-100 text-gray-500">
                        <UserIcon className="w-2.5 h-2.5" /> App/Web
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-gray-500 truncate">
                    {u.email}{u.phone_number ? ` • ${u.phone_number}` : ""}
                  </div>
                </div>
                {isSel && <CheckCircle2 className="w-4 h-4 text-[#c99335] shrink-0" />}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
