import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { getAnalyticsOverview, AnalyticsSummary } from "@/services/adminService";
import { formatNaira } from "@/data/rooms";

const COLORS = ["#1E3A8A", "#0D9488", "#D97706", "#E11D48", "#8B5CF6", "#059669"];

export function StaffAnalyticsOverview({ onNavigate }: { onNavigate?: (view: string) => void }) {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const res = await getAnalyticsOverview();
        setData(res);
      } catch (err) {
        console.error("Failed to load analytics:", err);
        toast.error("Failed to load real-time analytics data");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3 bg-white rounded-2xl border border-outline-variant/60 shadow-sm">
        <div className="w-10 h-10 border-3 border-secondary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-on-surface-variant font-medium">
          Aggregating real-time hotel revenue & occupancy analytics...
        </p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8">
      {/* Executive Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Confirmed Revenue */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-2 relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Total Confirmed Revenue
            </span>
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
              ₦
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-primary">
            {formatNaira(data.totalRevenue)}
          </p>
          <div className="flex items-center gap-2 text-[11px] text-emerald-800 font-semibold">
            <span>↑ Confirmed Bank Transfers & Paystack</span>
          </div>
        </motion.div>

        {/* Metric 2: Occupancy Rate */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.05 }}
          className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-2 relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Suite Occupancy Rate
            </span>
            <span className="w-8 h-8 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-sm">
              🏨
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-primary">{data.occupancyRate}%</p>
          <div className="flex items-center gap-2 text-[11px] text-on-surface-variant">
            <span>
              {data.totalRoomsCount - data.availableRoomsCount} / {data.totalRoomsCount} Suites
              Occupied
            </span>
          </div>
        </motion.div>

        {/* Metric 3: Active Reservations */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.1 }}
          className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-2 relative overflow-hidden cursor-pointer hover:border-secondary transition-colors"
          onClick={() => onNavigate?.("bookings")}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Active Reservations
            </span>
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-sm">
              🛎️
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-primary">{data.activeBookingsCount}</p>
          <div className="flex items-center justify-between text-[11px] text-secondary font-semibold">
            <span>Manage Reservations →</span>
          </div>
        </motion.div>

        {/* Metric 4: Pending Bank Proofs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.15 }}
          className="bg-amber-50/80 border border-amber-200 rounded-2xl p-5 shadow-2xs space-y-2 relative overflow-hidden cursor-pointer hover:border-amber-400 transition-colors"
          onClick={() => onNavigate?.("payments")}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider">
              Pending Transfer Audits
            </span>
            <span className="w-8 h-8 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center font-bold text-sm">
              💳
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-amber-950">
            {data.pendingVerificationsCount}
          </p>
          <div className="flex items-center justify-between text-[11px] text-amber-900 font-semibold">
            <span>Review Receipts →</span>
          </div>
        </motion.div>
      </div>

      {/* Main Charts Grid 1: Revenue Trends & Occupancy */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend Area Chart */}
        <div className="lg:col-span-2 bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-outline-variant/40 pb-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-primary">
                Monthly Revenue Performance
              </h3>
              <p className="text-xs text-on-surface-variant">
                Historical monthly gross revenue generated across all payment gateways.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-secondary bg-secondary/10 px-3 py-1 rounded-full">
              6-Month Trend
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.revenueByMonth}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B7280" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#6B7280" }}
                  tickFormatter={(val) => `₦${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value: number | string | Array<number | string>) => [
                    formatNaira(Number(value)),
                    "Revenue",
                  ]}
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderRadius: "12px",
                    borderColor: "#E5E7EB",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0D9488"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Room Category Distribution Pie Chart */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-2xs space-y-4">
          <div className="border-b border-outline-variant/40 pb-3">
            <h3 className="font-display text-lg font-semibold text-primary">
              Suite Category Share
            </h3>
            <p className="text-xs text-on-surface-variant">
              Inventory breakdown across room classes.
            </p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.roomCategoryShare}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {data.roomCategoryShare.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(
                    value: number | string | Array<number | string>,
                    name: number | string,
                  ) => [`${value} Suites`, name]}
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderRadius: "12px",
                    borderColor: "#E5E7EB",
                  }}
                />
                <Legend
                  layout="horizontal"
                  verticalAlign="bottom"
                  align="center"
                  wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Charts Grid 2: Occupancy Bar Chart & Payment Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Occupancy Rate Bar Chart */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-2xs space-y-4">
          <div className="border-b border-outline-variant/40 pb-3">
            <h3 className="font-display text-lg font-semibold text-primary">
              Occupancy Rate by Category (%)
            </h3>
            <p className="text-xs text-on-surface-variant">
              Percentage of occupied inventory per suite tier.
            </p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.occupancyByRoomType}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="roomType" tick={{ fontSize: 10, fill: "#6B7280" }} />
                <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} domain={[0, 100]} />
                <Tooltip
                  formatter={(value: number | string | Array<number | string>) => [
                    `${value}% Occupied`,
                    "Occupancy",
                  ]}
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderRadius: "12px",
                    borderColor: "#E5E7EB",
                  }}
                />
                <Bar dataKey="occupancyPercent" fill="#1E3A8A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Status Bar / Donut Chart */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-2xs space-y-4">
          <div className="border-b border-outline-variant/40 pb-3">
            <h3 className="font-display text-lg font-semibold text-primary">
              Payment Status Distribution
            </h3>
            <p className="text-xs text-on-surface-variant">
              Volume and total amount breakdown across transaction statuses.
            </p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.paymentStatusDistribution}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: "#6B7280" }} />
                <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} />
                <Tooltip
                  formatter={(
                    value: number | string | Array<number | string>,
                    _name: number | string,
                    props: { payload?: { amount?: number } },
                  ) => [
                    `${value} Transactions (${formatNaira(props.payload?.amount || 0)})`,
                    "Count",
                  ]}
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderRadius: "12px",
                    borderColor: "#E5E7EB",
                  }}
                />
                <Bar dataKey="count" fill="#D97706" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
