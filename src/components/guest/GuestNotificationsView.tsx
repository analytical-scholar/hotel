import { useState } from "react";
import {
  GuestNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "@/services/notificationService";
import { toast } from "sonner";

interface GuestNotificationsViewProps {
  notifications: GuestNotification[];
  onRefresh: () => void;
  onNavigateTab: (tab: string) => void;
}

export function GuestNotificationsView({
  notifications,
  onRefresh,
  onNavigateTab,
}: GuestNotificationsViewProps) {
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const displayList = filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

  const handleMarkRead = (notifId: string, linkTab?: string) => {
    markNotificationAsRead(notifId);
    onRefresh();
    if (linkTab) {
      onNavigateTab(linkTab);
    }
  };

  const handleMarkAll = () => {
    markAllNotificationsAsRead(notifications.map((n) => n.id));
    toast.success("All notifications marked as read");
    onRefresh();
  };

  const getTypeBadge = (type: GuestNotification["type"]) => {
    switch (type) {
      case "booking_confirmed":
        return { label: "Confirmed", color: "bg-emerald-100 text-emerald-900 border-emerald-300" };
      case "payment_successful":
        return { label: "Payment", color: "bg-blue-100 text-blue-900 border-blue-300" };
      case "upcoming_checkin":
        return { label: "Check-In", color: "bg-amber-100 text-amber-900 border-amber-300" };
      case "booking_completed":
        return { label: "Completed", color: "bg-indigo-100 text-indigo-900 border-indigo-300" };
      case "promotion":
        return { label: "Promo Offer", color: "bg-purple-100 text-purple-900 border-purple-300" };
      default:
        return { label: "Alert", color: "bg-slate-100 text-slate-800" };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-primary flex items-center gap-2">
            <span>Notification Center</span>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-xs font-bold">
                {unreadCount} Unread
              </span>
            )}
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Real-time updates regarding reservations, payment verifications, and guest offers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAll}
              className="px-4 py-2 bg-primary/10 text-primary hover:bg-primary/20 font-bold text-xs rounded-xl transition-colors"
            >
              ✓ Mark All as Read
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold ${
            filter === "all"
              ? "bg-primary text-white"
              : "bg-white border border-outline-variant/60 text-on-surface-variant"
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter("unread")}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold ${
            filter === "unread"
              ? "bg-primary text-white"
              : "bg-white border border-outline-variant/60 text-on-surface-variant"
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      {displayList.length === 0 ? (
        <div className="py-12 text-center text-xs text-on-surface-variant bg-surface-container-low rounded-2xl border border-outline-variant/40 p-6">
          No notifications to display.
        </div>
      ) : (
        <div className="space-y-3">
          {displayList.map((n) => {
            const badge = getTypeBadge(n.type);

            return (
              <div
                key={n.id}
                onClick={() => handleMarkRead(n.id, n.link_tab)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  n.read
                    ? "bg-white border-outline-variant/40 opacity-75 hover:opacity-100"
                    : "bg-amber-50/40 border-amber-300/80 shadow-xs"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${badge.color}`}
                    >
                      {badge.label}
                    </span>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />}
                    <span className="text-[10px] text-on-surface-variant font-mono">
                      {new Date(n.created_at).toLocaleTimeString("en-NG", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <h4 className="font-display text-sm font-bold text-primary">{n.title}</h4>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{n.message}</p>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center whitespace-nowrap">
                  {n.link_tab && (
                    <span className="text-xs font-bold text-secondary hover:underline">
                      View Details →
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
