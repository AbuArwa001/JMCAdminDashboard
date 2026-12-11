import api from "../api";

export interface AuditLogItem {
  id: string;
  actor_id: string | null;
  actor_email: string;
  actor_name: string;
  actor_role: string;
  action: string;
  module: string;
  severity: "critical" | "warning" | "info" | string;
  http_method: string;
  path: string;
  target_id: string | null;
  status_code: number;
  ip_address: string | null;
  user_agent: string | null;
  summary: string | null;
  created_at: string;
}

export interface AuditLogResponse {
  items: AuditLogItem[];
  total: number;
  critical_count: number;
  unique_actors: number;
  modules: string[];
}

export async function getAuditLogs(params: {
  search?: string;
  module?: string;
  severity?: string;
  limit?: number;
}): Promise<AuditLogResponse> {
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.module && params.module !== "all") qs.set("module", params.module);
  if (params.severity && params.severity !== "all") qs.set("severity", params.severity);
  qs.set("limit", String(params.limit ?? 150));
  const res = await api.get<AuditLogResponse>(`api/v1/audit-logs/?${qs.toString()}`);
  return res.data;
}

export function exportAuditLogsCsv(items: AuditLogItem[]) {
  const headers = ["Timestamp (UTC)", "Actor Name", "Actor Email", "Role", "Severity", "Module", "Action", "Method", "Path", "Status", "IP Address", "Details"];
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = items.map((r) => [
    r.created_at, r.actor_name, r.actor_email, r.actor_role, r.severity,
    r.module, r.action, r.http_method, r.path, r.status_code, r.ip_address || "", r.summary || "",
  ].map(esc).join(","));
  const blob = new Blob([[headers.map(esc).join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `jmc-staff-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
