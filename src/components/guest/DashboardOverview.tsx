import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { BookingWithDetails, PaymentWithDetails } from "@/integrations/supabase/types";
import { formatNaira } from "@/data/rooms";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface DashboardOverviewProps {
  bookings: BookingWithDetails[];
  payments: PaymentWithDetails[];
  loading: boolean;
  onNavigateTab: (tab: string) => void;
}

export function DashboardOverview({
  bookings,
  payments,
  loading,
  onNavigateTab,
}: DashboardOverviewProps) {
  const { profile, user } = useAuth();
  const userName = profile?.full_name || user?.email?.split("@")[0] || "Valued Guest";

  const [currentTime, setCurrentTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString("en-NG", {
          weekday: "short",
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, []);

  // Summary Metrics
  const activeBookings = bookings.filter(
    (b) => b.booking_status === "Confirmed" || b.booking_status === "Pending Payment",
  );
  const completedStays = bookings.filter((b) => b.booking_status === "Completed");
  const confirmedBookings = bookings.filter((b) => b.booking_status === "Confirmed");

  // Upcoming check-in
  const upcomingCheckIn = confirmedBookings
    .map((b) => ({ ...b, checkInTime: new Date(b.check_in_date).getTime() }))
    .filter((b) => b.checkInTime >= Date.now() - 86400000)
    .sort((a, b) => a.checkInTime - b.checkInTime)[0];

  const totalSpent = payments
    .filter((p) => p.payment_status === "Successful")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  // Membership Tier calculation
  let tier = {
    name: "Silver Tier",
    color: "bg-slate-100 text-slate-800 border-slate-300",
    icon: "🥈",
  };
  if (totalSpent >= 750000 || completedStays.length >= 5) {
    tier = {
      name: "VIP Platinum",
      color: "bg-purple-100 text-purple-900 border-purple-300",
      icon: "💎",
    };
  } else if (totalSpent >= 250000 || completedStays.length >= 2) {
    tier = { name: "Gold Tier", color: "bg-amber-100 text-amber-900 border-amber-300", icon: "👑" };
  }

  // Chart Data preparation
  // Monthly spending
  const monthlyMap: Record<string, number> = {};
  payments.forEach((p) => {
    if (p.payment_status === "Successful") {
      const date = new Date(p.created_at);
      const monthLabel = date.toLocaleString("default", { month: "short" });
      monthlyMap[monthLabel] = (monthlyMap[monthLabel] || 0) + Number(p.amount);
    }
  });

  const spendingChartData = Object.keys(monthlyMap).map((m) => ({
    month: m,
    amount: monthlyMap[m],
  }));

  // Fallback spending chart if empty
  const displaySpendingData =
    spendingChartData.length > 0
      ? spendingChartData
      : [
          { month: "May", amount: 0 },
          { month: "Jun", amount: 0 },
          { month: "Jul", amount: totalSpent },
        ];

  // Status Distribution Chart
  const statusCounts = {
    Confirmed: bookings.filter((b) => b.booking_status === "Confirmed").length,
    "Pending Payment": bookings.filter((b) => b.booking_status === "Pending Payment").length,
    Completed: bookings.filter((b) => b.booking_status === "Completed").length,
    Cancelled: bookings.filter((b) => b.booking_status === "Cancelled").length,
  };

  const statusPieData = [
    { name: "Confirmed", value: statusCounts.Confirmed, color: "#047857" },
    { name: "Pending Payment", value: statusCounts["Pending Payment"], color: "#D97706" },
    { name: "Completed", value: statusCounts.Completed, color: "#1D4ED8" },
    { name: "Cancelled", value: statusCounts.Cancelled, color: "#E11D48" },
  ].filter((item) => item.value > 0);

  const fallbackPieData = [
    { name: "Confirmed", value: 1, color: "#047857" },
    { name: "Completed", value: 1, color: "#1D4ED8" },
  ];

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-on-surface-variant flex items-center justify-center gap-2">
        <span className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span>Loading your personal guest sanctuary overview...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner Card */}
      <div className="bg-gradient-to-r from-primary via-primary-container to-primary text-white rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-xl border border-secondary/20">
        <div className="absolute top-0 right-0 w-80 h-80 bg-secondary/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={userName}
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover border-2 border-secondary shadow-md"
                />
              ) : (
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-secondary text-primary font-display font-bold text-2xl md:text-3xl flex items-center justify-center border-2 border-white/20 shadow-md">
                  {userName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 text-base">{tier.icon}</span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${tier.color}`}
                >
                  {tier.icon} {tier.name}
                </span>
                <span className="text-[11px] text-teal-200/90 font-mono">
                  {currentTime || "Sanctuary Time"}
                </span>
              </div>
              <h1 className="font-display text-2xl md:text-3xl font-bold">
                Welcome back, {userName}
              </h1>
              <p className="text-xs md:text-sm text-teal-100/80">
                Lekki Phase 1, Lagos · Skyline Guest Account
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <Link
              to="/rooms"
              className="px-5 py-2.5 bg-secondary text-primary font-bold text-xs rounded-xl hover:bg-secondary-container transition-all shadow-md text-center flex-1 md:flex-none"
            >
              + Book New Suite
            </Link>
            <button
              type="button"
              onClick={() => onNavigateTab("support")}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl backdrop-blur-xs transition-colors text-center flex-1 md:flex-none"
            >
              📞 Front Desk
            </button>
          </div>
        </div>
      </div>

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => onNavigateTab("my_bookings")}
          className="bg-white border border-outline-variant/60 hover:border-secondary/60 rounded-2xl p-5 shadow-xs cursor-pointer transition-all hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
              Active Bookings
            </span>
            <span className="text-xl group-hover:scale-110 transition-transform">🛎️</span>
          </div>
          <p className="font-display text-3xl font-bold text-primary mt-2">
            {activeBookings.length}
          </p>
          <span className="text-[11px] text-emerald-800 font-semibold block mt-1">
            {confirmedBookings.length} Confirmed Stay(s)
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          onClick={() => onNavigateTab("my_bookings")}
          className="bg-white border border-outline-variant/60 hover:border-secondary/60 rounded-2xl p-5 shadow-xs cursor-pointer transition-all hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
              Upcoming Check-in
            </span>
            <span className="text-xl group-hover:scale-110 transition-transform">🔑</span>
          </div>
          <p className="font-display text-lg font-bold text-primary mt-2 truncate">
            {upcomingCheckIn ? upcomingCheckIn.check_in_date : "None Scheduled"}
          </p>
          <span className="text-[11px] text-secondary font-semibold block mt-1 truncate">
            {upcomingCheckIn?.room?.room_name || "Ready for reservation"}
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          onClick={() => onNavigateTab("history")}
          className="bg-white border border-outline-variant/60 hover:border-secondary/60 rounded-2xl p-5 shadow-xs cursor-pointer transition-all hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
              Completed Stays
            </span>
            <span className="text-xl group-hover:scale-110 transition-transform">🏨</span>
          </div>
          <p className="font-display text-3xl font-bold text-primary mt-2">
            {completedStays.length}
          </p>
          <span className="text-[11px] text-on-surface-variant font-semibold block mt-1">
            Historical Records
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          onClick={() => onNavigateTab("payments")}
          className="bg-white border border-outline-variant/60 hover:border-secondary/60 rounded-2xl p-5 shadow-xs cursor-pointer transition-all hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
              Total Amount Spent
            </span>
            <span className="text-xl group-hover:scale-110 transition-transform">💳</span>
          </div>
          <p className="font-display text-2xl font-bold text-secondary mt-2">
            {formatNaira(totalSpent)}
          </p>
          <span className="text-[11px] text-emerald-800 font-semibold block mt-1">
            Verified Transactions
          </span>
        </motion.div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spending Chart */}
        <div className="lg:col-span-2 bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-outline-variant/40 pb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-primary">
                Monthly Spend Analytics
              </h3>
              <p className="text-xs text-on-surface-variant">
                Total Naira spent on suite bookings across billing cycles.
              </p>
            </div>
            <span className="text-xs font-bold text-secondary font-mono">
              {formatNaira(totalSpent)} Total
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={displaySpendingData}>
                <XAxis dataKey="month" stroke="#6b7280" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#6b7280"
                  fontSize={10}
                  tickLine={false}
                  tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value: number) => [
                    `₦${Number(value).toLocaleString("en-NG")}`,
                    "Spent",
                  ]}
                  contentStyle={{
                    backgroundColor: "#1E293B",
                    color: "#FFF",
                    borderRadius: "12px",
                    fontSize: "12px",
                    border: "none",
                  }}
                />
                <Bar dataKey="amount" fill="#D97706" radius={[6, 6, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="border-b border-outline-variant/40 pb-3">
            <h3 className="font-display text-lg font-bold text-primary">Booking Distribution</h3>
            <p className="text-xs text-on-surface-variant">
              Status breakdown of your reservations.
            </p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData.length > 0 ? statusPieData : fallbackPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(statusPieData.length > 0 ? statusPieData : fallbackPieData).map(
                    (entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ),
                  )}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [value, "Reservations"]}
                  contentStyle={{
                    backgroundColor: "#1E293B",
                    color: "#FFF",
                    borderRadius: "12px",
                    fontSize: "12px",
                    border: "none",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Bookings Quick Table */}
      <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-outline-variant/40 pb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-primary">Recent Reservations</h3>
            <p className="text-xs text-on-surface-variant">
              Your latest active and historical suite bookings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("my_bookings")}
            className="text-xs font-bold text-secondary hover:underline"
          >
            View All ({bookings.length}) →
          </button>
        </div>

        {bookings.length === 0 ? (
          <div className="py-8 text-center text-xs text-on-surface-variant space-y-2">
            <p className="font-semibold text-primary">No suite bookings on record yet.</p>
            <Link to="/rooms" className="text-secondary font-bold hover:underline inline-block">
              Explore Our Luxury Suites →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low text-on-surface-variant uppercase text-[10px] font-bold border-b border-outline-variant/40">
                <tr>
                  <th className="p-3">Reference</th>
                  <th className="p-3">Suite Name</th>
                  <th className="p-3">Dates</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {bookings.slice(0, 4).map((b) => (
                  <tr key={b.id} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="p-3 font-mono font-bold text-primary">{b.booking_reference}</td>
                    <td className="p-3 font-semibold text-primary">
                      {b.room?.room_name || "Suite"}
                    </td>
                    <td className="p-3 text-[11px]">
                      {b.check_in_date} → {b.check_out_date}
                    </td>
                    <td className="p-3 font-mono font-bold text-primary">
                      {formatNaira(b.total_amount)}
                    </td>
                    <td className="p-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          b.booking_status === "Confirmed"
                            ? "bg-emerald-100 text-emerald-900"
                            : b.booking_status === "Pending Payment"
                              ? "bg-amber-100 text-amber-900"
                              : b.booking_status === "Completed"
                                ? "bg-blue-100 text-blue-900"
                                : "bg-rose-100 text-rose-900"
                        }`}
                      >
                        {b.booking_status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => onNavigateTab("my_bookings")}
                        className="text-secondary font-bold hover:underline text-[11px]"
                      >
                        Details →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
