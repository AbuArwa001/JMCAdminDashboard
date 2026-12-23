"use client";

import { useState, useEffect, useCallback } from "react";
import { Users, Search, RefreshCw, UserCheck, UserX, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import PermissionGuard from "@/components/auth/PermissionGuard";
import { getStaffUsers, updateStaffUser, generatePasswordResetLink, getRbacRoles, createStaffUser, bulkDeleteMembers, cleanupTestBotMembers, StaffUser, RoleDetail } from "@/lib/rbac_api";
import { MembersTable } from "@/components/users/MembersTable";

export default function AppMembersPage() {
  const [members, setMembers] = useState<StaffUser[]>([]), [roles, setRoles] = useState<RoleDetail[]>([]);
  const [search, setSearch] = useState(""), [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended" | "deleted">("all");
  const [loading, setLoading] = useState(true), [busyId, setBusyId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [promoteUser, setPromoteUser] = useState<StaffUser | null>(null), [roleId, setRoleId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [allUsers, roleList] = await Promise.all([getStaffUsers("all", search.trim() || undefined, undefined, true), getRbacRoles()]);
      setMembers(allUsers.filter((u: StaffUser) => !u.is_admin));
      setRoles(roleList);
      if (!roleId && roleList.length > 0) setRoleId(roleList[0].id);
    } catch { toast.error("Failed to load registered members."); } finally { setLoading(false); }
  }, [search, roleId]);

  useEffect(() => { const t = setTimeout(load, 220); return () => clearTimeout(t); }, [load]);

  const nonDeleted = members.filter((m) => !m.is_deleted);
  const deletedMembers = members.filter((m) => m.is_deleted);
  const filtered = statusFilter === "deleted"
    ? deletedMembers
    : nonDeleted.filter((m) => statusFilter === "all" ? true : statusFilter === "active" ? m.is_active : !m.is_active);
  const activeCount = nonDeleted.filter((m) => m.is_active).length;

  const toggleSelect = (id: string) => setSelectedIds((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleMany = (ids: string[], checked: boolean) => setSelectedIds((p) => { const n = new Set(p); ids.forEach((id) => checked ? n.add(id) : n.delete(id)); return n; });

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0 || !confirm(`Delete ${selectedIds.size} selected member(s)? Staff accounts and members with donations or Itikaf records are automatically protected.`)) return;
    setBusyId("bulk");
    try {
      const res = await bulkDeleteMembers(Array.from(selectedIds));
      toast.success(`Deleted ${res.deleted_count} member(s).${res.skipped_with_activity ? ` Skipped ${res.skipped_with_activity} with donations/registrations.` : ""}`);
      setSelectedIds(new Set());
      load();
    } catch { toast.error("Bulk delete failed (Super Admin required)."); } finally { setBusyId(null); }
  };

  const handleCleanBots = async () => {
    if (!confirm("Remove zero-activity Google Play synthetic test accounts (*.#####@gmail.com)? Staff and active donors are never deleted.")) return;
    setBusyId("bots");
    try {
      const res = await cleanupTestBotMembers();
      toast.success(`Cleaned ${res.deleted_count} synthetic test account(s).`);
      setSelectedIds(new Set());
      load();
    } catch { toast.error("Cleanup failed (Super Admin required)."); } finally { setBusyId(null); }
  };

  const handleToggle = async (u: StaffUser) => {
    setBusyId(u.id);
    try { await updateStaffUser(u.id, { is_active: !u.is_active }); toast.success(u.is_active ? `Suspended ${u.full_name || u.email}` : `Reactivated ${u.full_name || u.email}`); load(); }
    catch { toast.error("Could not update member status."); } finally { setBusyId(null); }
  };

  const handleReset = async (u: StaffUser) => {
    setBusyId(u.id);
    try { const res = await generatePasswordResetLink(u.id); await navigator.clipboard?.writeText(res.password_reset_link).catch(() => {}); toast.success(`Reset link emailed to ${res.email} & copied.`); }
    catch { toast.error("Failed to generate reset link."); } finally { setBusyId(null); }
  };

  const confirmPromote = async () => {
    if (!promoteUser || !roleId) return;
    setBusyId(promoteUser.id);
    try { await createStaffUser({ full_name: promoteUser.full_name || promoteUser.username, email: promoteUser.email, phone_number: promoteUser.phone_number || "", role_id: roleId }); toast.success(`Promoted ${promoteUser.full_name || promoteUser.email} to Staff!`); setPromoteUser(null); load(); }
    catch { toast.error("Failed to promote member."); } finally { setBusyId(null); }
  };

  return (
    <PermissionGuard permission="users.manage">
      <div className="space-y-6 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#1a1512] text-[#c99335] shadow-md"><Users className="w-6 h-6" /></div>
            <div><h1 className="text-2xl font-bold text-[#1a1512]" style={{ fontFamily: "var(--font-cinzel), serif" }}>App & Web Members</h1><p className="text-xs text-gray-500">Staff accounts & donors with history are permanently protected from deletion</p></div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.size > 0 && <button disabled={busyId === "bulk"} onClick={handleBulkDelete} className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"><Trash2 className="w-3.5 h-3.5" /> Delete Selected ({selectedIds.size})</button>}
            <button disabled={busyId === "bots"} onClick={handleCleanBots} className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> Clean Play Test Bots</button>
            <button onClick={load} className="btn-secondary py-2 px-3.5 text-xs flex items-center gap-1.5"><RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh</button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between"><div><p className="text-[11px] font-bold uppercase text-gray-400">Active Directory</p><p className="text-2xl font-extrabold text-gray-900 mt-1">{nonDeleted.length}</p></div><div className="p-2.5 rounded-xl bg-sky-50 text-sky-600"><Users className="w-5 h-5" /></div></div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between"><div><p className="text-[11px] font-bold uppercase text-gray-400">Active</p><p className="text-2xl font-extrabold text-emerald-700 mt-1">{activeCount}</p></div><div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600"><UserCheck className="w-5 h-5" /></div></div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between"><div><p className="text-[11px] font-bold uppercase text-gray-400">Suspended / Self-Deleted</p><p className="text-2xl font-extrabold text-rose-600 mt-1">{nonDeleted.length - activeCount} <span className="text-xs font-semibold text-gray-400">/ {deletedMembers.length} del</span></p></div><div className="p-2.5 rounded-xl bg-rose-50 text-rose-600"><UserX className="w-5 h-5" /></div></div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1"><Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search members by name, email, or phone..." className="form-input pl-9 text-xs" /></div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100 self-start">{(["all", "active", "suspended", "deleted"] as const).map((s) => (<button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold capitalize transition ${statusFilter === s ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>{s === "deleted" ? `Deleted (${deletedMembers.length})` : s}</button>))}</div>
        </div>
        <MembersTable members={filtered} loading={loading} busyId={busyId} selectedIds={selectedIds} onToggleSelect={toggleSelect} onToggleSelectMany={toggleMany} onToggleActive={handleToggle} onResetPassword={handleReset} onPromote={setPromoteUser} />
        {promoteUser && <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"><div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4"><h3 className="text-base font-bold text-gray-900">Promote {promoteUser.full_name || promoteUser.email} to Staff</h3><select value={roleId} onChange={(e) => setRoleId(e.target.value)} className="form-input text-xs bg-white">{roles.map((r) => (<option key={r.id} value={r.id}>{r.role_name}</option>))}</select><div className="flex justify-end gap-2"><button onClick={() => setPromoteUser(null)} className="btn-secondary py-2 px-4 text-xs">Cancel</button><button onClick={confirmPromote} className="btn-primary py-2 px-4 text-xs">Confirm Promotion</button></div></div></div>}
      </div>
    </PermissionGuard>
  );
}
