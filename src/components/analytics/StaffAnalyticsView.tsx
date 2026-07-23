import { StaffAnalyticsData } from "@/services/reportsService";

interface StaffAnalyticsViewProps {
  data: StaffAnalyticsData;
}

export function StaffAnalyticsView({ data }: StaffAnalyticsViewProps) {
  return (
    <div className="space-y-6">
      {/* Top Staff Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Total Active Receptionists
          </span>
          <p className="text-2xl font-bold font-display text-primary">{data.totalReceptionists}</p>
          <p className="text-xs text-on-surface-variant">Front Desk Staff On Duty</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Super Admin Executives
          </span>
          <p className="text-2xl font-bold font-display text-primary">{data.totalSuperAdmins}</p>
          <p className="text-xs text-on-surface-variant">System Administrators</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Booking Check-in Approvals
          </span>
          <p className="text-2xl font-bold font-display text-emerald-800">
            {data.bookingApprovalsCount}
          </p>
          <p className="text-xs text-emerald-800 font-semibold">Processed Reservations</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Payment Verifications
          </span>
          <p className="text-2xl font-bold font-display text-indigo-900">
            {data.paymentApprovalsCount}
          </p>
          <p className="text-xs text-indigo-900 font-semibold">Bank Transfers Cleared</p>
        </div>
      </div>

      {/* Audit Trail Log */}
      <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4">
        <div>
          <h3 className="text-base font-bold text-primary font-display">
            Recent Staff Actions & Security Audit
          </h3>
          <p className="text-xs text-on-surface-variant">
            Immutable administrative activity log for operational compliance
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Staff Member</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Action Type</th>
                <th className="py-2.5 px-3">Resource Target</th>
                <th className="py-2.5 px-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.recentStaffActions.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-mono text-slate-500 text-[11px]">
                    {new Date(log.created_at).toLocaleString("en-NG", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-primary">{log.actor_name}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        log.actor_role === "Super Admin"
                          ? "bg-purple-100 text-purple-900"
                          : "bg-blue-100 text-blue-900"
                      }`}
                    >
                      {log.actor_role}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-800">
                    {log.action_type}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-700">{log.target_resource}</td>
                  <td className="py-2.5 px-3 text-slate-600 line-clamp-1">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
