"use client";

import { useEffect, useState } from "react";
import { X, Users, Download, Loader2 } from "lucide-react";
import { format } from "date-fns";
import api from "@/lib/api";
import { exportToCSV } from "@/lib/utils";

interface Props {
  event: any;
  onClose: () => void;
}

export function EventRegistrationsModal({ event, onClose }: Props) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/api/v1/events/${event.id}/registrations/`)
      .then((res) => setRows(Array.isArray(res.data) ? res.data : []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [event.id]);

  const handleExport = () => {
    exportToCSV(
      rows.map((r) => ({
        Name: r.full_name || "Guest",
        Email: r.email || "",
        Phone: r.phone || "",
        Registered: r.created_at ? format(new Date(r.created_at), "yyyy-MM-dd HH:mm") : "",
      })),
      `event_${event.id}_attendees`
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-amber-600" />
            <div>
              <h3 className="font-bold text-gray-900 text-base">Registered Attendees ({rows.length})</h3>
              <p className="text-xs text-gray-500">{event.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {rows.length > 0 && (
              <button onClick={handleExport} className="px-3 py-1.5 text-xs font-semibold bg-amber-50 text-amber-700 rounded-lg border border-amber-200 flex items-center gap-1.5 hover:bg-amber-100">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            )}
            <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100"><X className="w-5 h-5" /></button>
          </div>
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-amber-600" /></div>
          ) : rows.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-12">No attendees have registered for this event yet.</p>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase border-b border-gray-100">
                <tr><th className="pb-2">Name</th><th className="pb-2">Email</th><th className="pb-2">Phone</th><th className="pb-2">Date</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 font-semibold text-gray-800">{r.full_name || "Guest"}</td>
                    <td className="py-2.5 text-gray-600">{r.email || "—"}</td>
                    <td className="py-2.5 text-gray-600">{r.phone || "—"}</td>
                    <td className="py-2.5 text-gray-400 text-xs">{r.created_at ? format(new Date(r.created_at), "MMM d, HH:mm") : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
