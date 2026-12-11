"use client";

import clsx from "clsx";
import { ShieldAlert, AlertTriangle, Info, Globe } from "lucide-react";
import { AuditLogItem } from "@/lib/services/audit";

const SEV_STYLE: Record<string, string> = {
  critical: "bg-rose-50 text-rose-700 border-rose-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  info: "bg-sky-50 text-sky-700 border-sky-200",
};

export function AuditLogTable({ items, loading }: { items: AuditLogItem[]; loading: boolean }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-500 font-bold">
              <th className="py-3.5 px-4">Timestamp</th>
              <th className="py-3.5 px-4">Staff Actor</th>
              <th className="py-3.5 px-4">Action & Severity</th>
              <th className="py-3.5 px-4">Module & Endpoint</th>
              <th className="py-3.5 px-4">Details</th>
              <th className="py-3.5 px-4 text-right">Status & IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={6} className="py-12 text-center text-gray-400">Loading immutable audit trail...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={6} className="py-12 text-center text-gray-400">No staff audit events match your current filters.</td></tr>
            ) : (
              items.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/60 transition align-top">
                  <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-gray-500">
                    {new Date(log.created_at.endsWith("Z") ? log.created_at : `${log.created_at}Z`).toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-gray-900">{log.actor_name}</div>
                    <div className="text-[11px] text-gray-500">{log.actor_email}</div>
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px] font-semibold">
                      {log.actor_role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={clsx("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase", SEV_STYLE[log.severity] || SEV_STYLE.info)}>
                      {log.severity === "critical" ? <ShieldAlert className="w-3 h-3" /> : log.severity === "warning" ? <AlertTriangle className="w-3 h-3" /> : <Info className="w-3 h-3" />}
                      {log.severity}
                    </span>
                    <div className="font-mono font-bold text-gray-800 mt-1 text-[11px]">{log.action}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-[10px] font-bold">{log.module}</span>
                    <div className="font-mono text-[10px] text-gray-500 mt-1 max-w-[220px] truncate" title={`${log.http_method} ${log.path}`}>
                      <span className="font-bold text-gray-700">{log.http_method}</span> {log.path}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-mono text-[10px] text-gray-600 max-w-[260px] break-all line-clamp-2" title={log.summary || ""}>
                      {log.summary || <span className="text-gray-300">—</span>}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <span className={clsx("px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border", log.status_code < 400 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200")}>
                      HTTP {log.status_code}
                    </span>
                    {log.ip_address && (
                      <div className="text-[10px] font-mono text-gray-400 mt-1 flex items-center justify-end gap-1">
                        <Globe className="w-3 h-3" /> {log.ip_address}
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
