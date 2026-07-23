import { useState } from "react";
import { motion } from "framer-motion";
import { RevenueAnalyticsData } from "@/services/reportsService";
import { formatNaira } from "@/data/rooms";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface RevenueAnalyticsViewProps {
  data: RevenueAnalyticsData;
}

export function RevenueAnalyticsView({ data }: RevenueAnalyticsViewProps) {
  const [timeframe, setTimeframe] = useState<"daily" | "weekly" | "monthly" | "annual">("monthly");

  const getActiveChartData = () => {
    switch (timeframe) {
      case "daily":
        return data.dailyRevenue.map((d) => ({
          label: d.date,
          revenue: d.revenue,
          bookings: d.bookings,
        }));
      case "weekly":
        return data.weeklyRevenue.map((w) => ({
          label: w.week,
          revenue: w.revenue,
          bookings: w.bookings,
        }));
      case "monthly":
        return data.monthlyRevenue.map((m) => ({
          label: m.month,
          revenue: m.revenue,
          bookings: m.bookings,
        }));
      case "annual":
        return data.annualRevenue.map((a) => ({
          label: a.year,
          revenue: a.revenue,
          bookings: a.bookings,
        }));
      default:
        return data.monthlyRevenue.map((m) => ({
          label: m.month,
          revenue: m.revenue,
          bookings: m.bookings,
        }));
    }
  };

  const chartData = getActiveChartData();

  return (
    <div className="space-y-6">
      {/* Top Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-surface to-surface-container-low border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Revenue Growth
          </span>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-display text-emerald-800">
              +{data.revenueGrowthPercent}%
            </span>
            <span className="text-xs text-emerald-800 font-medium">Month-on-Month</span>
          </div>
          <p className="text-[11px] text-on-surface-variant">Strong direct booking surge</p>
        </div>

        <div className="bg-gradient-to-br from-surface to-surface-container-low border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Highest Earning Month
          </span>
          <p className="text-xl font-bold font-display text-primary truncate">
            {data.highestEarningMonth}
          </p>
          <p className="text-xs text-primary font-semibold">
            {formatNaira(data.highestEarningMonthAmount)} Revenue
          </p>
        </div>

        <div className="bg-gradient-to-br from-surface to-surface-container-low border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Top Earning Suite Category
          </span>
          <p className="text-sm font-bold font-display text-primary line-clamp-1">
            {data.highestEarningRoomType}
          </p>
          <p className="text-xs text-emerald-800 font-semibold">Premier Suite Contribution</p>
        </div>

        <div className="bg-gradient-to-br from-surface to-surface-container-low border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Average Booking Value
          </span>
          <p className="text-xl font-bold font-display text-primary truncate">
            {formatNaira(data.averageBookingValue)}
          </p>
          <p className="text-xs text-on-surface-variant">Per Confirmed Stay</p>
        </div>
      </div>

      {/* Main Revenue Chart */}
      <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-primary font-display">
              Revenue Performance & Trends
            </h3>
            <p className="text-xs text-on-surface-variant">
              Real-time revenue accumulation breakdown across time intervals
            </p>
          </div>

          <div className="flex items-center space-x-1 bg-surface-container-low p-1 rounded-xl border border-outline-variant/40">
            {(["daily", "weekly", "monthly", "annual"] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-colors ${
                  timeframe === tf
                    ? "bg-primary text-white shadow-2xs"
                    : "text-on-surface-variant hover:text-primary hover:bg-surface"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1E293B" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#1E293B" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: number | string | Array<number | string>) => [
                  formatNaira(Number(value)),
                  "Revenue",
                ]}
                labelStyle={{ fontWeight: "bold", color: "#0F172A" }}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #CBD5E1",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#0F172A"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#revenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
