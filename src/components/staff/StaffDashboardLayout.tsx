import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { SkylineLogo } from "@/components/site/SkylineLogo";

// Staff Sub Views
import { StaffAnalyticsOverview } from "./StaffAnalyticsOverview";
import { BookingManagement } from "@/components/booking/BookingManagement";
import { PaymentManagement } from "@/components/payment/PaymentManagement";
import { RoomManagement } from "@/components/admin/RoomManagement";
import { UserManagementView } from "./UserManagementView";
import { AuditLogsView } from "./AuditLogsView";
import { ReportsAnalyticsModule } from "@/components/analytics/ReportsAnalyticsModule";
import { HotelSettingsView } from "./HotelSettingsView";

export type StaffViewTab =
  | "analytics"
  | "bookings"
  | "payments"
  | "rooms"
  | "users"
  | "audit"
  | "reports"
  | "settings";

interface StaffDashboardLayoutProps {
  defaultTab?: StaffViewTab;
}

export function StaffDashboardLayout({ defaultTab = "analytics" }: StaffDashboardLayoutProps) {
  const { user, profile, role, logout } = useAuth();
  const navigate = useNavigate();

  const isSuperAdmin = role === "Super Admin";
  const userName = profile?.full_name || user?.email?.split("@")[0] || "Staff Member";

  const [activeTab, setActiveTab] = useState<StaffViewTab>(defaultTab);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Quick Action Modal State
  const [quickActionOpen, setQuickActionOpen] = useState(false);

  // Notification Drawer State
  const [notifOpen, setNotifOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out of Staff Portal");
    navigate({ to: "/" });
  };

  const navItems: {
    id: StaffViewTab;
    label: string;
    icon: string;
    adminOnly?: boolean;
    badge?: string;
  }[] = [
    { id: "analytics", label: "Executive Intelligence", icon: "📊" },
    { id: "bookings", label: "Reservations & Stays", icon: "🛎️" },
    { id: "payments", label: "Payment Verifications", icon: "💳" },
    { id: "rooms", label: "Room & Suite Inventory", icon: "🏨" },
    { id: "users", label: "User & Staff RBAC", icon: "👥", adminOnly: true },
    { id: "audit", label: "Security Audit Logs", icon: "📜" },
    { id: "reports", label: "Reports & Analytics", icon: "📈" },
    { id: "settings", label: "Hotel & Bank Settings", icon: "⚙️", adminOnly: true },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800">
      {/* Sidebar for Desktop */}
      <aside
        className={`bg-slate-900 text-slate-100 border-r border-slate-800 flex-col transition-all duration-300 z-30 hidden md:flex ${
          sidebarOpen ? "w-64" : "w-20"
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-amber-400/10 text-amber-300 border border-amber-400/30 flex items-center justify-center shrink-0">
              <SkylineLogo className="w-6 h-6" />
            </div>
            {sidebarOpen && (
              <div className="truncate">
                <h1 className="font-display font-semibold text-sm text-white tracking-wide truncate">
                  Skyline Staff
                </h1>
                <span
                  className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    isSuperAdmin
                      ? "bg-purple-500/20 text-purple-300 border border-purple-400/30"
                      : "bg-teal-500/20 text-teal-300 border border-teal-400/30"
                  }`}
                >
                  {role}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors hidden md:block"
            title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
          >
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        {/* Sidebar Navigation Menu */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-none">
          {navItems.map((item) => {
            if (item.adminOnly && !isSuperAdmin) {
              return null; // Hide Super Admin tabs from Receptionists
            }

            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all group ${
                  active
                    ? "bg-amber-500 text-slate-950 font-bold shadow-md"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <span className="text-base shrink-0">{item.icon}</span>
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer User Card */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60">
          {sidebarOpen ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={userName}
                    className="w-8 h-8 rounded-full object-cover border border-amber-400"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0">
                    {userName.substring(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="truncate">
                  <p className="text-xs font-semibold text-white truncate">{userName}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2 bg-slate-800 hover:bg-rose-900/40 text-rose-300 hover:text-rose-200 border border-slate-700/60 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
              >
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2 text-rose-400 hover:bg-rose-900/30 rounded-lg flex items-center justify-center text-sm"
              title="Sign Out"
            >
              🚪
            </button>
          )}
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20 px-4 md:px-8 py-3.5 flex items-center justify-between shadow-2xs">
          {/* Mobile Menu & Breadcrumbs */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden text-slate-700 p-2 rounded-lg hover:bg-slate-100"
            >
              ☰
            </button>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 hidden sm:inline">Staff Portal</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-bold text-slate-900 capitalize">
                {navItems.find((i) => i.id === activeTab)?.label || activeTab}
              </span>
            </div>
          </div>

          {/* Top Actions: Search, Quick Action, Notifications, Profile */}
          <div className="flex items-center gap-3">
            {/* Quick Action Button */}
            <button
              type="button"
              onClick={() => setQuickActionOpen(true)}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5"
            >
              <span>⚡ Quick Action</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-sm transition-colors relative"
                title="Staff Notifications"
              >
                🔔
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full" />
              </button>

              {/* Notification Drawer Popover */}
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 text-xs space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="font-bold text-slate-900">Staff Notifications</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-slate-400 hover:text-slate-700 text-xs"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 space-y-0.5">
                      <p className="font-bold text-amber-900">💳 Pending Bank Transfer Review</p>
                      <p className="text-[11px] text-amber-800">
                        New transfer receipt uploaded for booking #SKY-8821.
                      </p>
                    </div>

                    <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 space-y-0.5">
                      <p className="font-bold text-emerald-900">🛎️ New Guest Check-In</p>
                      <p className="text-[11px] text-emerald-800">
                        Guest arrived for Atlantic Penthouse Suite #501.
                      </p>
                    </div>

                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-0.5">
                      <p className="font-bold text-slate-900">🧹 Housekeeping Update</p>
                      <p className="text-[11px] text-slate-600">
                        Presidential Suite #602 marked as Available.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Role Badge */}
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200">
              <span
                className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                  isSuperAdmin
                    ? "bg-purple-100 text-purple-900 border border-purple-300"
                    : "bg-teal-100 text-teal-900 border border-teal-300"
                }`}
              >
                {role}
              </span>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-900 text-white p-4 space-y-2 border-b border-slate-800 animate-in fade-in duration-200">
            {navItems.map((item) => {
              if (item.adminOnly && !isSuperAdmin) return null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                    activeTab === item.id
                      ? "bg-amber-500 text-slate-950 font-bold"
                      : "text-slate-300"
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
            <div className="pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left py-2 text-rose-400 font-bold text-xs"
              >
                🚪 Sign Out ({userName})
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 max-w-[1400px] w-full mx-auto space-y-8">
          {activeTab === "analytics" && <ReportsAnalyticsModule />}
          {activeTab === "bookings" && <BookingManagement />}
          {activeTab === "payments" && <PaymentManagement />}
          {activeTab === "rooms" && <RoomManagement />}
          {activeTab === "users" && <UserManagementView />}
          {activeTab === "audit" && <AuditLogsView />}
          {activeTab === "reports" && <ReportsAnalyticsModule />}
          {activeTab === "settings" && <HotelSettingsView />}
        </main>
      </div>

      {/* Quick Action Launcher Modal */}
      <AnimatePresence>
        {quickActionOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md w-full space-y-6 shadow-2xl"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <span className="font-display text-lg font-bold text-slate-900">
                  ⚡ Staff Quick Actions
                </span>
                <button
                  type="button"
                  onClick={() => setQuickActionOpen(false)}
                  className="text-slate-400 hover:text-slate-700 text-sm"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("bookings");
                    setQuickActionOpen(false);
                  }}
                  className="p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl space-y-1 text-left transition-colors"
                >
                  <span className="text-xl block">🛎️</span>
                  <p className="font-bold text-slate-900">Manage Reservations</p>
                  <p className="text-[11px] text-slate-500">View live guest check-ins & stays.</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("payments");
                    setQuickActionOpen(false);
                  }}
                  className="p-4 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl space-y-1 text-left transition-colors"
                >
                  <span className="text-xl block">💳</span>
                  <p className="font-bold text-amber-950">Verify Bank Transfer</p>
                  <p className="text-[11px] text-amber-800">Audit transfer receipts.</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("rooms");
                    setQuickActionOpen(false);
                  }}
                  className="p-4 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl space-y-1 text-left transition-colors"
                >
                  <span className="text-xl block">🏨</span>
                  <p className="font-bold text-teal-950">Manage Suites</p>
                  <p className="text-[11px] text-teal-800">Update rates & availability.</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("reports");
                    setQuickActionOpen(false);
                  }}
                  className="p-4 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl space-y-1 text-left transition-colors"
                >
                  <span className="text-xl block">📥</span>
                  <p className="font-bold text-blue-950">Export Financials</p>
                  <p className="text-[11px] text-blue-800">Download CSV statement.</p>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
