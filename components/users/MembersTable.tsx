"use client";

import { useState, useEffect } from "react";
import clsx from "clsx";
import { KeyRound, ShieldCheck, ShieldOff, UserPlus, Mail, Phone } from "lucide-react";
import { StaffUser } from "@/lib/rbac_api";
import { MembersPagination } from "./MembersPagination";

interface Props {
  members: StaffUser[];
  loading: boolean;
  busyId: string | null;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectMany: (ids: string[], checked: boolean) => void;
  onToggleActive: (u: StaffUser) => void;
  onResetPassword: (u: StaffUser) => void;
  onPromote: (u: StaffUser) => void;
}

export function MembersTable({ members, loading, busyId, selectedIds, onToggleSelect, onToggleSelectMany, onToggleActive, onResetPassword, onPromote }: Props) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(members.length / pageSize));
    if (page > maxPage) setPage(1);
  }, [members.length, pageSize, page]);

  const paged = members.slice((page - 1) * pageSize, page * pageSize);
  const pagedIds = paged.map((u) => u.id);
  const allOnPageSelected = pagedIds.length > 0 && pagedIds.every((id) => selectedIds.has(id));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-500 font-bold">
              <th className="py-3.5 px-3 w-10">
                <input type="checkbox" checked={allOnPageSelected} onChange={(e) => onToggleSelectMany(pagedIds, e.target.checked)} className="rounded accent-amber-600 cursor-pointer" />
              </th>
              <th className="py-3.5 px-3">Member</th>
              <th className="py-3.5 px-4">Contact</th>
              <th className="py-3.5 px-4">Account Type</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={6} className="py-12 text-center text-gray-400">Loading registered members...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={6} className="py-12 text-center text-gray-400">No registered members found.</td></tr>
            ) : (
              paged.map((u) => {
                const init = (u.full_name || u.email || "?")[0].toUpperCase();
                const isBusy = busyId === u.id;
                const checked = selectedIds.has(u.id);
                return (
                  <tr key={u.id} className={clsx("hover:bg-gray-50/60 transition", checked && "bg-amber-50/40")}>
                    <td className="py-3 px-3">
                      <input type="checkbox" checked={checked} onChange={() => onToggleSelect(u.id)} className="rounded accent-amber-600 cursor-pointer" />
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-emerald-900/10 text-emerald-900 font-bold flex items-center justify-center shrink-0">{init}</div>
                        <div><div className="font-bold text-gray-900">{u.full_name || u.username}</div><div className="text-[11px] text-gray-400 font-mono">@{u.username}</div></div>
                      </div>
                    </td>
                    <td className="py-3 px-4 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-gray-700"><Mail className="w-3 h-3 text-gray-400" /> {u.is_deleted ? (u.deleted_email || u.email) : u.email}</div>
                      {u.phone_number && <div className="flex items-center gap-1.5 text-gray-500 text-[11px]"><Phone className="w-3 h-3 text-gray-400" /> {u.phone_number}</div>}
                      {u.is_deleted && u.deletion_reason && <div className="text-[11px] text-rose-600 italic truncate max-w-[220px]">Reason: {u.deletion_reason}</div>}
                    </td>
                    <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">{u.is_deleted ? "Self-Deleted" : u.firebase_uid ? "Mobile / Web App" : "Portal / Seeded"}</span></td>
                    <td className="py-3 px-4"><span className={clsx("px-2.5 py-0.5 rounded-full text-[10px] font-bold border", u.is_deleted ? "bg-gray-100 text-gray-600 border-gray-300" : u.is_active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200")}>{u.is_deleted ? "Deleted" : u.is_active ? "Active" : "Suspended"}</span></td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {!u.is_deleted ? (
                        <div className="inline-flex items-center gap-1">
                          <button disabled={isBusy} onClick={() => onToggleActive(u)} title={u.is_active ? "Suspend Member" : "Reactivate Member"} className={clsx("p-1.5 rounded-lg transition disabled:opacity-40", u.is_active ? "text-rose-600 hover:bg-rose-50" : "text-emerald-600 hover:bg-emerald-50")}>{u.is_active ? <ShieldOff className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}</button>
                          <button disabled={isBusy} onClick={() => onResetPassword(u)} title="Email & Copy Password Reset Link" className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-50 transition disabled:opacity-40"><KeyRound className="w-4 h-4" /></button>
                          <button disabled={isBusy} onClick={() => onPromote(u)} title="Promote to Staff Portal" className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 transition disabled:opacity-40"><UserPlus className="w-4 h-4" /></button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-gray-400">{u.deleted_at ? new Date(u.deleted_at).toLocaleDateString() : "Archived"}</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {!loading && members.length > 0 && <MembersPagination total={members.length} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />}
    </div>
  );
}
