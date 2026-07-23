import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { getCompleteAnalyticsData, DateFilterOption } from "@/services/reportsService";
import { ExecutiveKpiCards } from "./ExecutiveKpiCards";
import { RevenueAnalyticsView } from "./RevenueAnalyticsView";
import { BookingAnalyticsView } from "./BookingAnalyticsView";
import { OccupancyAnalyticsView } from "./OccupancyAnalyticsView";
import { GuestAnalyticsView } from "./GuestAnalyticsView";
import { PaymentAnalyticsView } from "./PaymentAnalyticsView";
import { ReviewAnalyticsView } from "./ReviewAnalyticsView";
import { StaffAnalyticsView } from "./StaffAnalyticsView";
import { OperationalReportsTable } from "./OperationalReportsTable";
import { ScheduledReportsModal } from "./ScheduledReportsModal";

export type AnalyticsTab =
  | "overview"
  | "revenue"
  | "bookings"
  | "occupancy"
  | "guests"
  | "payments"
  | "reviews"
  | "staff"
  | "reports";

export function ReportsAnalyticsModule() {
  const { user, profile } = useAuth();
  const isSuperAdmin = profile?.role === "Super Admin";

  const [activeTab, setActiveTab] = useState<AnalyticsTab>("overview");
  const [dateFilter, setDateFilter] = useState<DateFilterOption>("this_month");
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>(undefined);
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>(undefined);

  const [analyticsData, setAnalyticsData] = useState<Awaited<
    ReturnType<typeof getCompleteAnalyticsData>
  > | null>(null);
  const [loading, setLoading] = useState(true);
  const [isScheduledModalOpen, setIsScheduledModalOpen] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const data = await getCompleteAnalyticsData(dateFilter, customStartDate, customEndDate);
        setAnalyticsData(data);
      } catch (err) {
        console.error("Failed to load analytics data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [dateFilter, customStartDate, customEndDate]);

  // Handle RBAC restriction redirect if a Receptionist tries to access restricted tabs
  useEffect(() => {
    if (!isSuperAdmin && (activeTab === "revenue" || activeTab === "staff")) {
      setActiveTab("overview");
    }
  }, [isSuperAdmin, activeTab]);

  const tabs: { id: AnalyticsTab; label: string; icon: string; superAdminOnly?: boolean }[] = [
    { id: "overview", label: "Executive Overview", icon: "📈" },
    { id: "revenue", label: "Revenue Analytics", icon: "₦", superAdminOnly: true },
    { id: "bookings", label: "Booking Analytics", icon: "🛎️" },
    { id: "occupancy", label: "Occupancy Analytics", icon: "🏨" },
    { id: "guests", label: "Guest Analytics", icon: "👥" },
    { id: "payments", label: "Payment Analytics", icon: "💳" },
    { id: "reviews", label: "Review Analytics", icon: "⭐" },
    { id: "staff", label: "Staff Analytics", icon: "🛡️", superAdminOnly: true },
    { id: "reports", label: "Exportable Reports", icon: "📄" },
  ];

  const allowedTabs = tabs.filter((t) => !t.superAdminOnly || isSuperAdmin);

  return (
    <div className="space-y-6">
      {/* Module Title Header & Quick Actions */}
      <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold font-display text-primary">
              Reports & Business Analytics
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isSuperAdmin
                  ? "bg-purple-100 text-purple-900 border border-purple-200"
                  : "bg-blue-100 text-blue-900 border border-blue-200"
              }`}
            >
              {profile?.role || "Super Admin"} View
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-1">
            Real-time executive intelligence, operational metrics, occupancy tracking, and
            exportable reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Scheduled Reports Button */}
          {isSuperAdmin && (
            <button
              onClick={() => setIsScheduledModalOpen(true)}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
            >
              ⏰ Schedule Email Reports
            </button>
          )}

          {/* Quick Date Range Filter */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateFilterOption)}
            className="px-3 py-2 text-xs font-bold border border-slate-300 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last_7_days">Last 7 Days</option>
            <option value="last_30_days">Last 30 Days</option>
            <option value="this_month">This Month</option>
            <option value="last_month">Last Month</option>
            <option value="this_year">This Year</option>
          </select>
        </div>
      </div>

      {/* Analytics Tabs Bar */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
        {allowedTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
              activeTab === t.id
                ? "bg-primary text-white shadow-xs"
                : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
            }`}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Main Tab Content */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">
            Synchronizing live Supabase database metrics...
          </p>
        </div>
      ) : !analyticsData ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 text-xs">
          Unable to compute analytics data at this moment. Please refresh the page.
        </div>
      ) : (
        <div className="space-y-6">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <ExecutiveKpiCards kpis={analyticsData.executiveKpis} isSuperAdmin={isSuperAdmin} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {isSuperAdmin && <RevenueAnalyticsView data={analyticsData.revenueAnalytics} />}
                <OccupancyAnalyticsView data={analyticsData.occupancyAnalytics} />
              </div>
            </div>
          )}

          {/* REVENUE TAB (Super Admin) */}
          {activeTab === "revenue" && isSuperAdmin && (
            <RevenueAnalyticsView data={analyticsData.revenueAnalytics} />
          )}

          {/* BOOKINGS TAB */}
          {activeTab === "bookings" && (
            <BookingAnalyticsView data={analyticsData.bookingAnalytics} />
          )}

          {/* OCCUPANCY TAB */}
          {activeTab === "occupancy" && (
            <OccupancyAnalyticsView data={analyticsData.occupancyAnalytics} />
          )}

          {/* GUESTS TAB */}
          {activeTab === "guests" && <GuestAnalyticsView data={analyticsData.guestAnalytics} />}

          {/* PAYMENTS TAB */}
          {activeTab === "payments" && (
            <PaymentAnalyticsView data={analyticsData.paymentAnalytics} />
          )}

          {/* REVIEWS TAB */}
          {activeTab === "reviews" && <ReviewAnalyticsView data={analyticsData.reviewAnalytics} />}

          {/* STAFF TAB (Super Admin) */}
          {activeTab === "staff" && isSuperAdmin && (
            <StaffAnalyticsView data={analyticsData.staffAnalytics} />
          )}

          {/* EXPORTABLE REPORTS TAB */}
          {activeTab === "reports" && (
            <OperationalReportsTable
              isSuperAdmin={isSuperAdmin}
              staffName={profile?.full_name || "Staff Member"}
              bookings={analyticsData.filteredBookings}
              payments={analyticsData.filteredPayments}
              rooms={analyticsData.rooms}
              profiles={analyticsData.profiles}
              reviews={analyticsData.reviews}
              auditLogs={analyticsData.auditLogs}
              dateFilter={dateFilter}
              onDateFilterChange={setDateFilter}
            />
          )}
        </div>
      )}

      {/* Scheduled Reports Modal */}
      <ScheduledReportsModal
        isOpen={isScheduledModalOpen}
        onClose={() => setIsScheduledModalOpen(false)}
      />
    </div>
  );
}
