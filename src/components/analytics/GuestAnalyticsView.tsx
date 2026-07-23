import { GuestAnalyticsData } from "@/services/reportsService";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface GuestAnalyticsViewProps {
  data: GuestAnalyticsData;
}

const REGION_COLORS = ["#0F172A", "#2563EB", "#D97706"];

export function GuestAnalyticsView({ data }: GuestAnalyticsViewProps) {
  return (
    <div className="space-y-6">
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Total Guest Database
          </span>
          <p className="text-2xl font-bold font-display text-primary">
            {data.totalRegisteredGuests}
          </p>
          <p className="text-xs text-on-surface-variant">Verified Profiles</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            New Guests This Month
          </span>
          <p className="text-2xl font-bold font-display text-emerald-800">
            +{data.newGuestsThisMonth}
          </p>
          <p className="text-xs text-emerald-800 font-medium">Monthly Member Acquisition</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Returning Guests
          </span>
          <p className="text-2xl font-bold font-display text-indigo-900">
            {data.returningGuestsCount}
          </p>
          <p className="text-xs text-indigo-900 font-semibold">Multiple Stays Record</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Average Guest Stay
          </span>
          <p className="text-2xl font-bold font-display text-primary">
            {data.averageGuestStayNights} Nights
          </p>
          <p className="text-xs text-on-surface-variant">Optimal length of stay</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Guest Origin & Demographics */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-primary font-display">
              Guest Geographic Origin
            </h3>
            <p className="text-xs text-on-surface-variant">
              Regional demographic distribution of registered guests
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.demographicsDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  dataKey="count"
                  nameKey="region"
                >
                  {data.demographicsDistribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={REGION_COLORS[index % REGION_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Guest Retention & Loyalty Stats */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-primary font-display">
              Guest Loyalty & Retention Breakdown
            </h3>
            <p className="text-xs text-on-surface-variant">
              Repeat visitors and high-value VIP guest frequency
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-100">
              <div>
                <p className="text-xs font-bold text-primary">First-Time Visitors</p>
                <p className="text-[11px] text-on-surface-variant">
                  Experiencing Skyline Suites for the first time
                </p>
              </div>
              <span className="text-base font-bold text-primary">
                {Math.max(0, data.totalRegisteredGuests - data.returningGuestsCount)}
              </span>
            </div>

            <div className="flex justify-between items-center p-3.5 bg-emerald-50 rounded-xl border border-emerald-100">
              <div>
                <p className="text-xs font-bold text-emerald-950">Repeat VIP Guests</p>
                <p className="text-[11px] text-emerald-800">2 or more confirmed luxury stays</p>
              </div>
              <span className="text-base font-bold text-emerald-950">
                {data.returningGuestsCount}
              </span>
            </div>

            <div className="flex justify-between items-center p-3.5 bg-indigo-50 rounded-xl border border-indigo-100">
              <div>
                <p className="text-xs font-bold text-indigo-950">Loyalty Retention Index</p>
                <p className="text-[11px] text-indigo-900">Proportion of repeat stay bookings</p>
              </div>
              <span className="text-base font-bold text-indigo-950">
                {Math.round((data.returningGuestsCount / (data.totalRegisteredGuests || 1)) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
