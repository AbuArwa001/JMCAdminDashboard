"use client";

import { useState, useEffect, useCallback } from "react";
import { ShieldAlert, Search, RefreshCw, Download, Users, Activity, Lock } from "lucide-react";
import PermissionGuard from "@/components/auth/PermissionGuard";
import { AuditLogItem, exportAuditLogsCsv, getAuditLogs } from "@/lib/services/audit";
import { AuditLogTable } from "@/components/audit/AuditLogTable";

const SEVERITIES = ["all", "critical", "warning", "info"] as const;

export default function AuditLogsPage() {
  const [items, setItems] = useState<AuditLogItem[]>([]);
  const [modules, setModules] = useState<string[]>([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, actors: 0 });
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [severity, setSeverity] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAuditLogs({ search: search.trim() || undefined, module: moduleFilter, severity });
      setItems(data.items);
      setModules(data.modules);
      setStats({ total: data.total, critical: data.critical_count, actors: data.unique_actors });
    } finally { setLoading(false); }
  }, [search, moduleFilter, severity]);

  useEffect(() => {
    const t = setTimeout(load, 220);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <PermissionGuard permission="roles.manage">
      <div className="space-y-6 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#1a1512] text-[#c99335] shadow-md"><ShieldAlert className="w-6 h-6" /></div>
            <div>
              <h1 className="text-2xl font-bold text-[#1a1512] tracking-tight" style={{ fontFamily: "var(--font-cinzel), serif" }}>
                Staff Security & Audit Trail
              </h1>
              <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                <Lock className="w-3 h-3 text-emerald-600" /> Immutable append-only log of all critical staff actions
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="btn-secondary py-2 px-3 text-xs flex items-center gap-1.5">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
            <button onClick={() => exportAuditLogsCsv(items)} disabled={items.length === 0} className="btn-primary py-2 px-3.5 text-xs flex items-center gap-1.5 disabled:opacity-50">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div><p className="text-[11px] font-bold uppercase text-gray-400">Logged Events</p><p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.total}</p></div>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600"><Activity className="w-5 h-5" /></div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div><p className="text-[11px] font-bold uppercase text-gray-400">Critical Actions</p><p className="text-2xl font-extrabold text-rose-600 mt-1">{stats.critical}</p></div>
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600"><ShieldAlert className="w-5 h-5" /></div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div><p className="text-[11px] font-bold uppercase text-gray-400">Active Staff Actors</p><p className="text-2xl font-extrabold text-emerald-700 mt-1">{stats.actors}</p></div>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600"><Users className="w-5 h-5" /></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search staff name, email, action, IP, or details..." className="form-input pl-9 text-xs" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} className="form-input text-xs w-auto bg-white">
              <option value="all">All Modules</option>
              {modules.map((m) => (<option key={m} value={m}>{m}</option>))}
            </select>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100">
              {SEVERITIES.map((s) => (
                <button key={s} onClick={() => setSeverity(s)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize transition ${severity === s ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <AuditLogTable items={items} loading={loading} />
      </div>
    </PermissionGuard>
  );
}
