"use client";

import { useState, useEffect, useCallback } from "react";
import { Users, Search, RefreshCw, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";
import PermissionGuard from "@/components/auth/PermissionGuard";
import { getStaffUsers, updateStaffUser, generatePasswordResetLink, getRbacRoles, createStaffUser, StaffUser, RoleDetail } from "@/lib/rbac_api";
import { MembersTable } from "@/components/users/MembersTable";

export default function AppMembersPage() {
  const [members, setMembers] = useState<StaffUser[]>([]);
  const [roles, setRoles] = useState<RoleDetail[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended">("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [promoteUser, setPromoteUser] = useState<StaffUser | null>(null);
  const [roleId, setRoleId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [allUsers, roleList] = await Promise.all([getStaffUsers("all", search.trim() || undefined), getRbacRoles()]);
      setMembers(allUsers.filter((u: StaffUser) => !u.is_admin));
      setRoles(roleList);
      if (!roleId && roleList.length > 0) setRoleId(roleList[0].id);
    } catch { toast.error("Failed to load registered members."); }
    finally { setLoading(false); }
  }, [search, roleId]);

  useEffect(() => { const t = setTimeout(load, 220); return () => clearTimeout(t); }, [load]);

  const filtered = members.filter((m) => statusFilter === "all" ? true : statusFilter === "active" ? m.is_active : !m.is_active);
  const activeCount = members.filter((m) => m.is_active).length;

  const handleToggle = async (u: StaffUser) => {
    setBusyId(u.id);
    try {
      await updateStaffUser(u.id, { is_active: !u.is_active });
      toast.success(u.is_active ? `Suspended ${u.full_name || u.email}` : `Reactivated ${u.full_name || u.email}`);
      load();
    } catch { toast.error("Could not update member status."); } finally { setBusyId(null); }
  };

  const handleReset = async (u: StaffUser) => {
    setBusyId(u.id);
    try {
      const res = await generatePasswordResetLink(u.id);
      await navigator.clipboard?.writeText(res.password_reset_link).catch(() => {});
      toast.success(`Password reset link emailed to ${res.email} & copied to clipboard.`);
    } catch { toast.error("Failed to generate reset link."); } finally { setBusyId(null); }
  };

  const confirmPromote = async () => {
    if (!promoteUser || !roleId) return;
    setBusyId(promoteUser.id);
    try {
      await createStaffUser({ full_name: promoteUser.full_name || promoteUser.username, email: promoteUser.email, phone_number: promoteUser.phone_number || "", role_id: roleId });
      toast.success(`${promoteUser.full_name || promoteUser.email} promoted to Staff Portal!`);
      setPromoteUser(null);
      load();
    } catch { toast.error("Failed to promote member."); } finally { setBusyId(null); }
  };

  return (
    <PermissionGuard permission="users.manage">
      <div className="space-y-6 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#1a1512] text-[#c99335] shadow-md"><Users className="w-6 h-6" /></div>
            <div><h1 className="text-2xl font-bold text-[#1a1512]" style={{ fontFamily: "var(--font-cinzel), serif" }}>App & Web Members</h1><p className="text-xs text-gray-500">Manage congregants registered on the mobile app and web portal</p></div>
          </div>
          <button onClick={load} className="btn-secondary py-2 px-3.5 text-xs flex items-center gap-1.5 self-start sm:self-auto"><RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between"><div><p className="text-[11px] font-bold uppercase text-gray-400">Total Members</p><p className="text-2xl font-extrabold text-gray-900 mt-1">{members.length}</p></div><div className="p-2.5 rounded-xl bg-sky-50 text-sky-600"><Users className="w-5 h-5" /></div></div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between"><div><p className="text-[11px] font-bold uppercase text-gray-400">Active</p><p className="text-2xl font-extrabold text-emerald-700 mt-1">{activeCount}</p></div><div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600"><UserCheck className="w-5 h-5" /></div></div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between"><div><p className="text-[11px] font-bold uppercase text-gray-400">Suspended</p><p className="text-2xl font-extrabold text-rose-600 mt-1">{members.length - activeCount}</p></div><div className="p-2.5 rounded-xl bg-rose-50 text-rose-600"><UserX className="w-5 h-5" /></div></div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1"><Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search members by name, email, or phone..." className="form-input pl-9 text-xs" /></div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100 self-start">
            {(["all", "active", "suspended"] as const).map((s) => (<button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold capitalize transition ${statusFilter === s ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}>{s}</button>))}
          </div>
        </div>
        <MembersTable members={filtered} loading={loading} busyId={busyId} onToggleActive={handleToggle} onResetPassword={handleReset} onPromote={setPromoteUser} />
        {promoteUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4">
              <h3 className="text-base font-bold text-gray-900">Promote {promoteUser.full_name || promoteUser.email} to Staff</h3>
              <select value={roleId} onChange={(e) => setRoleId(e.target.value)} className="form-input text-xs bg-white">{roles.map((r) => (<option key={r.id} value={r.id}>{r.role_name}</option>))}</select>
              <div className="flex justify-end gap-2"><button onClick={() => setPromoteUser(null)} className="btn-secondary py-2 px-4 text-xs">Cancel</button><button onClick={confirmPromote} className="btn-primary py-2 px-4 text-xs">Confirm Promotion</button></div>
            </div>
          </div>
        )}
      </div>
    </PermissionGuard>
  );
}
