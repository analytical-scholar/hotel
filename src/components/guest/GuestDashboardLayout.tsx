import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { SkylineLogo } from "@/components/site/SkylineLogo";
import { BookingWithDetails, PaymentWithDetails } from "@/integrations/supabase/types";
import { getGuestBookings } from "@/services/bookingService";
import { getGuestPayments } from "@/services/paymentService";
import { GuestNotification, generateGuestNotifications } from "@/services/notificationService";

// Sub views
import { DashboardOverview } from "./DashboardOverview";
import { GuestBookingsView } from "./GuestBookingsView";
import { GuestBookingHistoryView } from "./GuestBookingHistoryView";
import { GuestPaymentsView } from "./GuestPaymentsView";
import { GuestProfileView } from "./GuestProfileView";
import { GuestReviewsView } from "./GuestReviewsView";
import { GuestNotificationsView } from "./GuestNotificationsView";
import { GuestSupportView } from "./GuestSupportView";
import { GuestSettingsView } from "./GuestSettingsView";

export type GuestTab =
  | "overview"
  | "my_bookings"
  | "history"
  | "payments"
  | "profile"
  | "reviews"
  | "notifications"
  | "support"
  | "settings";

const SIDEBAR_ITEMS: Array<{
  id: GuestTab;
  label: string;
  icon: string;
}> = [
  { id: "overview", label: "Dashboard", icon: "📊" },
  { id: "my_bookings", label: "My Bookings", icon: "🛎️" },
  { id: "history", label: "Booking History", icon: "📜" },
  { id: "payments", label: "Payments", icon: "💳" },
  { id: "profile", label: "Profile", icon: "👤" },
  { id: "reviews", label: "Reviews", icon: "⭐" },
  { id: "notifications", label: "Notifications", icon: "🔔" },
  { id: "support", label: "Help & Support", icon: "📞" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

export function GuestDashboardLayout() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<GuestTab>("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Live Supabase Data
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [payments, setPayments] = useState<PaymentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  // Notifications state
  const [notifications, setNotifications] = useState<GuestNotification[]>([]);

  const loadGuestData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [bData, pData] = await Promise.all([
        getGuestBookings(user.id),
        getGuestPayments(user.id),
      ]);
      setBookings(bData);
      setPayments(pData);

      const notifs = generateGuestNotifications(user.id, bData, pData);
      setNotifications(notifs);
    } catch (err) {
      console.error("Failed to fetch guest portal data:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadGuestData();
  }, [loadGuestData]);

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/auth" });
  };

  const userName = profile?.full_name || user?.email?.split("@")[0] || "Valued Guest";

  return (
    <div className="min-h-screen bg-surface-container-low/40 flex flex-col font-sans">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-outline-variant/40 shadow-2xs">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Mobile Drawer Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-surface-container text-primary font-bold hover:bg-surface-container-high transition-colors"
              aria-label="Toggle Navigation Drawer"
            >
              ☰
            </button>

            {/* Brand Logo / Portal Label */}
            <Link to="/" className="flex items-center gap-2">
              <div className="p-1 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <SkylineLogo className="h-6 w-6" />
              </div>
              <span className="font-display font-bold text-lg md:text-xl text-primary tracking-tight">
                Skyline<span className="text-secondary font-serif italic">Suites</span>
              </span>
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
                Guest Portal
              </span>
            </Link>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-3">
            {/* Notification Bell Button */}
            <button
              type="button"
              onClick={() => setActiveTab("notifications")}
              className="relative p-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary transition-colors text-base"
              title="Notifications"
            >
              <span>🔔</span>
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-bounce shadow-xs">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {/* User Profile Mini Badge */}
            <div
              onClick={() => setActiveTab("profile")}
              className="flex items-center gap-2.5 p-1.5 pl-3 rounded-full border border-outline-variant/60 hover:bg-surface-container cursor-pointer transition-colors"
            >
              <div className="text-right hidden sm:block text-xs">
                <p className="font-bold text-primary leading-none">{userName}</p>
                <p className="text-[10px] text-on-surface-variant leading-tight">{user?.email}</p>
              </div>

              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={userName}
                  className="w-8 h-8 rounded-full object-cover border border-secondary"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center border border-secondary">
                  {userName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 max-w-[1400px] w-full mx-auto px-4 md:px-8 py-6 flex gap-8">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-6">
          <div className="bg-white border border-outline-variant/60 rounded-2xl p-4 shadow-2xs space-y-2 sticky top-20">
            <div className="px-3 py-2 border-b border-outline-variant/30 mb-2">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-widest block">
                Sanctuary Navigation
              </span>
              <p className="font-display font-semibold text-xs text-primary">
                Guest Control Center
              </p>
            </div>

            <nav className="space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                const isNotif = item.id === "notifications";

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                      isActive
                        ? "bg-primary text-white shadow-sm"
                        : "text-on-surface-variant hover:bg-surface-container hover:text-primary"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm">{item.icon}</span>
                      <span>{item.label}</span>
                    </div>

                    {isNotif && unreadNotifCount > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive ? "bg-white text-primary" : "bg-rose-500 text-white"
                        }`}
                      >
                        {unreadNotifCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-outline-variant/40">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-700 hover:bg-rose-50 transition-colors flex items-center gap-2.5"
              >
                <span>🚪</span>
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-xs"
                onClick={() => setIsMobileMenuOpen(false)}
              />

              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                className="relative z-10 w-72 bg-white h-full p-6 space-y-6 shadow-2xl flex flex-col justify-between"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-outline-variant/40">
                    <span className="font-display font-bold text-lg text-primary">Guest Menu</span>
                    <button
                      type="button"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center font-bold text-primary"
                    >
                      ✕
                    </button>
                  </div>

                  <nav className="space-y-1">
                    {SIDEBAR_ITEMS.map((item) => {
                      const isActive = activeTab === item.id;
                      const isNotif = item.id === "notifications";

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setIsMobileMenuOpen(false);
                          }}
                          className={`w-full px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                            isActive
                              ? "bg-primary text-white shadow-sm"
                              : "text-on-surface-variant hover:bg-surface-container"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-base">{item.icon}</span>
                            <span>{item.label}</span>
                          </div>

                          {isNotif && unreadNotifCount > 0 && (
                            <span className="px-2 py-0.5 bg-rose-500 text-white rounded-full text-[10px] font-bold">
                              {unreadNotifCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-4 py-3 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors flex items-center gap-3"
                >
                  <span>🚪</span>
                  <span>Logout Account</span>
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === "overview" && (
              <DashboardOverview
                bookings={bookings}
                payments={payments}
                loading={loading}
                onNavigateTab={(tab) => setActiveTab(tab as GuestTab)}
              />
            )}

            {activeTab === "my_bookings" && (
              <GuestBookingsView
                bookings={bookings}
                loading={loading}
                onContactSupport={() => setActiveTab("support")}
              />
            )}

            {activeTab === "history" && (
              <GuestBookingHistoryView bookings={bookings} loading={loading} />
            )}

            {activeTab === "payments" && (
              <GuestPaymentsView payments={payments} loading={loading} />
            )}

            {activeTab === "profile" && <GuestProfileView />}

            {activeTab === "reviews" && <GuestReviewsView bookings={bookings} />}

            {activeTab === "notifications" && (
              <GuestNotificationsView
                notifications={notifications}
                onRefresh={loadGuestData}
                onNavigateTab={(tab) => setActiveTab(tab as GuestTab)}
              />
            )}

            {activeTab === "support" && <GuestSupportView />}

            {activeTab === "settings" && <GuestSettingsView />}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
