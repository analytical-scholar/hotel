import { OccupancyAnalyticsData } from "@/services/reportsService";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

interface OccupancyAnalyticsViewProps {
  data: OccupancyAnalyticsData;
}

export function OccupancyAnalyticsView({ data }: OccupancyAnalyticsViewProps) {
  return (
    <div className="space-y-6">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Current Occupancy Rate
          </span>
          <p className="text-2xl font-bold font-display text-primary">
            {data.currentOccupancyRate}%
          </p>
          <p className="text-xs text-emerald-800 font-semibold">Active Guest Occupancy</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Most Popular Suite Category
          </span>
          <p className="text-base font-bold font-display text-primary truncate">
            {data.mostBookedRoomType}
          </p>
          <p className="text-xs text-on-surface-variant">Highest demand & repeat bookings</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Lowest Occupancy Category
          </span>
          <p className="text-base font-bold font-display text-slate-800 truncate">
            {data.leastBookedRoomType}
          </p>
          <p className="text-xs text-amber-800 font-semibold">Opportunities for promotion</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Occupancy Timeline Chart */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-primary font-display">
              Occupancy Timeline Trend
            </h3>
            <p className="text-xs text-on-surface-variant">
              Monthly occupancy percentage fluctuations across seasons
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.monthlyOccupancyTimeline}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="occGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                />
                <Tooltip
                  formatter={(val: number | string | Array<number | string>) => [
                    `${val}%`,
                    "Occupancy Rate",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke="#059669"
                  strokeWidth={2}
                  fill="url(#occGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Room Category Utilization */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-primary font-display">
              Suite Category Utilization
            </h3>
            <p className="text-xs text-on-surface-variant">
              Occupancy percentage by individual room category
            </p>
          </div>

          <div className="space-y-4">
            {data.roomCategoryUtilization.map((cat) => (
              <div key={cat.roomType} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-medium">
                  <span className="text-primary font-bold">{cat.roomType}</span>
                  <span className="text-on-surface-variant">
                    {cat.occupied} / {cat.total} occupied ({cat.rate}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-900 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(5, cat.rate))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
