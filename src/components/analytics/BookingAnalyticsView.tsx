import { motion } from "framer-motion";
import { BookingAnalyticsData } from "@/services/reportsService";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface BookingAnalyticsViewProps {
  data: BookingAnalyticsData;
}

const STATUS_COLORS = ["#059669", "#D97706", "#2563EB", "#DC2626"];

export function BookingAnalyticsView({ data }: BookingAnalyticsViewProps) {
  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Average Stay Duration
          </span>
          <p className="text-2xl font-bold font-display text-primary">
            {data.averageStayDurationNights} Nights
          </p>
          <p className="text-xs text-on-surface-variant">Per Guest Reservation</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Primary Booking Channel
          </span>
          <p className="text-2xl font-bold font-display text-emerald-800">Direct Website (85%)</p>
          <p className="text-xs text-on-surface-variant">Zero third-party commission overhead</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Booking Completion Rate
          </span>
          <p className="text-2xl font-bold font-display text-primary">92.4%</p>
          <p className="text-xs text-emerald-800 font-semibold">High Conversion Efficiency</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bookings Monthly Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-primary font-display">
              Monthly Booking Volume & Trends
            </h3>
            <p className="text-xs text-on-surface-variant">
              Number of total reservations confirmed per month
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.bookingsPerMonth}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: number | string | Array<number | string>) => [
                    `${value} Stays`,
                    "Bookings",
                  ]}
                  contentStyle={{ borderRadius: "12px", border: "1px solid #CBD5E1" }}
                />
                <Bar dataKey="count" fill="#1E293B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Booking Status Distribution Pie Chart */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-primary font-display">
              Booking Status Distribution
            </h3>
            <p className="text-xs text-on-surface-variant">
              Breakdown by current reservation state
            </p>
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="status"
                >
                  {data.statusDistribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number | string | Array<number | string>) => [
                    `${val} Bookings`,
                    "Count",
                  ]}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 border-t border-slate-100 pt-3">
            {data.statusDistribution.map((item, idx) => (
              <div key={item.status} className="flex justify-between items-center text-xs">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[idx % STATUS_COLORS.length] }}
                  />
                  {item.status}
                </span>
                <span className="font-bold text-primary">
                  {item.count} ({item.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
