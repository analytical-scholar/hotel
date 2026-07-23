import { useState, useEffect } from "react";
import { getAuditLogs, AuditLogItem } from "@/services/adminService";

export function AuditLogsView() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [actionFilter, setActionFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const refreshLogs = () => {
    const fetched = getAuditLogs();
    setLogs(fetched);
  };

  useEffect(() => {
    refreshLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesAction = actionFilter === "All" || log.action_type === actionFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      log.actor_name.toLowerCase().includes(q) ||
      log.target_resource.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q);

    return matchesAction && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-primary">
            Security & Operations Audit Logs
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Immutable log trail of staff activities, reservation updates, payment verifications, and
            system settings changes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refreshLogs}
            className="px-3.5 py-2 bg-surface-container border border-outline-variant/60 rounded-xl text-xs font-semibold text-primary hover:bg-surface-container-high transition-colors flex items-center gap-1.5"
          >
            <span>🔄 Refresh Logs</span>
          </button>

          <div className="relative min-w-[240px]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search actor, target, detail..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-outline-variant/60 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-secondary text-primary"
            />
            <span className="absolute left-3 top-2.5 text-on-surface-variant">🔍</span>
          </div>
        </div>
      </div>

      {/* Action Type Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          "All",
          "BOOKING_UPDATE",
          "PAYMENT_VERIFY",
          "ROOM_UPDATE",
          "ROLE_CHANGE",
          "SETTINGS_UPDATE",
          "SYSTEM_EVENT",
        ].map((a) => (
          <button
            key={a}
            onClick={() => setActionFilter(a)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              actionFilter === a
                ? "bg-primary text-white shadow-sm"
                : "bg-white border border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      {/* Audit Log Table */}
      {filteredLogs.length === 0 ? (
        <div className="py-12 text-center space-y-2 bg-white rounded-2xl border border-dashed border-outline-variant/60">
          <span className="text-3xl block">📜</span>
          <p className="text-sm font-semibold text-primary">No Audit Log Entries Found</p>
          <p className="text-xs text-on-surface-variant">
            No system actions match the selected filter criteria.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-outline-variant/60 rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low text-on-surface-variant uppercase tracking-wider text-[10px] border-b border-outline-variant/40 font-bold">
                <tr>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Actor</th>
                  <th className="p-3.5">Action Type</th>
                  <th className="p-3.5">Target Resource</th>
                  <th className="p-3.5">Audit Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30 text-on-surface-variant">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="p-3.5 font-mono text-[11px] text-primary whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString("en-NG", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </td>

                    <td className="p-3.5 whitespace-nowrap">
                      <div className="font-semibold text-primary">{log.actor_name}</div>
                      <span
                        className={`inline-block text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                          log.actor_role === "Super Admin"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-teal-100 text-teal-800"
                        }`}
                      >
                        {log.actor_role}
                      </span>
                    </td>

                    <td className="p-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          log.action_type === "PAYMENT_VERIFY"
                            ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                            : log.action_type === "BOOKING_UPDATE"
                              ? "bg-blue-100 text-blue-900 border border-blue-300"
                              : log.action_type === "ROLE_CHANGE"
                                ? "bg-purple-100 text-purple-900 border border-purple-300"
                                : "bg-amber-100 text-amber-900 border border-amber-300"
                        }`}
                      >
                        {log.action_type}
                      </span>
                    </td>

                    <td className="p-3.5 font-mono font-bold text-secondary whitespace-nowrap">
                      {log.target_resource}
                    </td>

                    <td className="p-3.5 text-primary text-xs">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
