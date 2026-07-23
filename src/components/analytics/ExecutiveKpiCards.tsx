import { motion } from "framer-motion";
import { ExecutiveKpiData } from "@/services/reportsService";
import { formatNaira } from "@/data/rooms";

interface ExecutiveKpiCardsProps {
  kpis: ExecutiveKpiData;
  isSuperAdmin: boolean;
  onNavigateTab?: (tab: string) => void;
}

export function ExecutiveKpiCards({ kpis, isSuperAdmin, onNavigateTab }: ExecutiveKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {/* 1. Total Revenue (Super Admin Only) */}
      {isSuperAdmin && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
              Total Revenue
            </span>
            <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
              ₦
            </span>
          </div>
          <p className="font-display text-xl font-bold text-primary truncate">
            {formatNaira(kpis.totalRevenue)}
          </p>
          <p className="text-[10px] text-emerald-800 font-semibold">Lifetime Confirmed</p>
        </motion.div>
      )}

      {/* 2. Revenue Today (Super Admin Only) */}
      {isSuperAdmin && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.03 }}
          className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
              Revenue Today
            </span>
            <span className="w-7 h-7 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs">
              ☀️
            </span>
          </div>
          <p className="font-display text-xl font-bold text-teal-950 truncate">
            {formatNaira(kpis.revenueToday)}
          </p>
          <p className="text-[10px] text-on-surface-variant">Last 24 Hours</p>
        </motion.div>
      )}

      {/* 3. Revenue This Month (Super Admin Only) */}
      {isSuperAdmin && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.06 }}
          className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
              Revenue This Month
            </span>
            <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xs">
              📅
            </span>
          </div>
          <p className="font-display text-xl font-bold text-primary truncate">
            {formatNaira(kpis.revenueThisMonth)}
          </p>
          <p className="text-[10px] text-emerald-800 font-semibold">↑ +14.8% vs last month</p>
        </motion.div>
      )}

      {/* 4. Occupancy Rate */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.09 }}
        className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
            Occupancy Rate
          </span>
          <span className="w-7 h-7 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-xs">
            🏨
          </span>
        </div>
        <p className="font-display text-xl font-bold text-primary">{kpis.occupancyRate}%</p>
        <p className="text-[10px] text-on-surface-variant">
          {kpis.occupiedRooms} / {kpis.availableRooms + kpis.occupiedRooms} Suites Occupied
        </p>
      </motion.div>

      {/* 5. Total Bookings */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.12 }}
        className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
            Total Bookings
          </span>
          <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
            🛎️
          </span>
        </div>
        <p className="font-display text-xl font-bold text-primary">{kpis.totalBookings}</p>
        <p className="text-[10px] text-on-surface-variant">
          Active: {kpis.activeBookings} | Completed: {kpis.completedBookings}
        </p>
      </motion.div>

      {/* 6. Active Stay Reservations */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.15 }}
        className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
            Active Bookings
          </span>
          <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
            ✅
          </span>
        </div>
        <p className="font-display text-xl font-bold text-primary">{kpis.activeBookings}</p>
        <p className="text-[10px] text-emerald-800 font-semibold">Confirmed Stays</p>
      </motion.div>

      {/* 7. Pending Payments (Super Admin or Receptionist) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.18 }}
        className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 shadow-2xs space-y-1"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider">
            Pending Payments
          </span>
          <span className="w-7 h-7 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center font-bold text-xs">
            💳
          </span>
        </div>
        <p className="font-display text-xl font-bold text-amber-950">{kpis.pendingPayments}</p>
        <p className="text-[10px] text-amber-800 font-semibold">Requires Verification</p>
      </motion.div>

      {/* 8. Available Suites */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.21 }}
        className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
            Available Suites
          </span>
          <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xs">
            🔑
          </span>
        </div>
        <p className="font-display text-xl font-bold text-primary">{kpis.availableRooms}</p>
        <p className="text-[10px] text-on-surface-variant">Ready for Check-In</p>
      </motion.div>

      {/* 9. Registered Guests */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.24 }}
        className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
            Total Guests
          </span>
          <span className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-800 flex items-center justify-center font-bold text-xs">
            👥
          </span>
        </div>
        <p className="font-display text-xl font-bold text-primary">{kpis.totalGuests}</p>
        <p className="text-[10px] text-indigo-900 font-semibold">
          {kpis.returningGuests} Returning Guests
        </p>
      </motion.div>

      {/* 10. Guest Experience Rating */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.27 }}
        className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-1"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
            Average Rating
          </span>
          <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
            ⭐
          </span>
        </div>
        <p className="font-display text-xl font-bold text-primary">{kpis.averageRating} / 5.0</p>
        <p className="text-[10px] text-on-surface-variant">Guest Reviews Satisfaction</p>
      </motion.div>
    </div>
  );
}
