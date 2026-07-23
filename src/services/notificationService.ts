import { BookingWithDetails, PaymentWithDetails } from "@/integrations/supabase/types";

export interface GuestNotification {
  id: string;
  guest_id: string;
  type:
    | "booking_confirmed"
    | "payment_successful"
    | "upcoming_checkin"
    | "booking_completed"
    | "promotion";
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  link_tab?: string;
}

const STORAGE_READ_KEY = "skyline_read_notifications";

function getReadIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_READ_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveReadIds(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_READ_KEY, JSON.stringify(ids));
  } catch (err) {
    console.error("Failed to save read notification IDs:", err);
  }
}

/**
 * Generate dynamic notifications based on live bookings and payments for the logged in guest
 */
export function generateGuestNotifications(
  guestId: string,
  bookings: BookingWithDetails[],
  payments: PaymentWithDetails[],
): GuestNotification[] {
  const readIds = getReadIds();
  const notifications: GuestNotification[] = [];

  // Promotional Notifications
  notifications.push({
    id: `promo-vip-1`,
    guest_id: guestId,
    type: "promotion",
    title: "✨ Exclusive VIP Weekend Suite Upgrade",
    message:
      "Enjoy 15% complimentary discount on all Presidential & Atlantic Sky Suites this upcoming weekend.",
    read: readIds.includes("promo-vip-1"),
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    link_tab: "bookings",
  });

  notifications.push({
    id: `promo-spa-2`,
    guest_id: guestId,
    type: "promotion",
    title: "🍷 Complimentary Sunset Wine & Spa Lounge",
    message:
      "All confirmed suite guests receive complimentary entry to the rooftop infinity lounge from 6:00 PM - 8:00 PM.",
    read: readIds.includes("promo-spa-2"),
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    link_tab: "bookings",
  });

  // Booking based notifications
  bookings.forEach((b) => {
    if (b.booking_status === "Confirmed") {
      const isRead = readIds.includes(`notif-conf-${b.id}`);
      notifications.push({
        id: `notif-conf-${b.id}`,
        guest_id: guestId,
        type: "booking_confirmed",
        title: `Reservation Confirmed — ${b.booking_reference}`,
        message: `Your reservation for ${b.room?.room_name || "Skyline Suite"} (${b.check_in_date} to ${b.check_out_date}) is fully confirmed. We look forward to welcoming you!`,
        read: isRead,
        created_at: b.updated_at || b.created_at,
        link_tab: "my_bookings",
      });

      // Check upcoming checkin
      const checkInTime = new Date(b.check_in_date).getTime();
      const now = Date.now();
      const daysDiff = (checkInTime - now) / (1000 * 60 * 60 * 24);
      if (daysDiff >= 0 && daysDiff <= 3) {
        notifications.push({
          id: `notif-checkin-${b.id}`,
          guest_id: guestId,
          type: "upcoming_checkin",
          title: `🔑 Upcoming Stay Reminder — ${b.room?.room_name || "Suite"}`,
          message: `Your check-in date is approaching on ${b.check_in_date}. Express check-in is ready at our Lekki Front Desk.`,
          read: readIds.includes(`notif-checkin-${b.id}`),
          created_at: new Date().toISOString(),
          link_tab: "my_bookings",
        });
      }
    } else if (b.booking_status === "Completed") {
      notifications.push({
        id: `notif-comp-${b.id}`,
        guest_id: guestId,
        type: "booking_completed",
        title: `Thank You for Staying with Skyline Suites`,
        message: `Your stay in ${b.room?.room_name || "Skyline Suite"} was completed. We would love to hear your thoughts — leave a review in your Guest Portal!`,
        read: readIds.includes(`notif-comp-${b.id}`),
        created_at: b.updated_at || b.created_at,
        link_tab: "reviews",
      });
    }
  });

  // Payment based notifications
  payments.forEach((p) => {
    if (p.payment_status === "Successful") {
      notifications.push({
        id: `notif-pay-${p.id}`,
        guest_id: guestId,
        type: "payment_successful",
        title: `Payment Received — ${p.payment_reference}`,
        message: `Payment of ₦${Number(p.amount).toLocaleString("en-NG")} via ${p.payment_method} was successfully verified. Receipt is ready.`,
        read: readIds.includes(`notif-pay-${p.id}`),
        created_at: p.created_at,
        link_tab: "payments",
      });
    }
  });

  // Sort newest first
  return notifications.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export function markNotificationAsRead(notifId: string) {
  const readIds = getReadIds();
  if (!readIds.includes(notifId)) {
    readIds.push(notifId);
    saveReadIds(readIds);
  }
}

export function markAllNotificationsAsRead(notifIds: string[]) {
  const readIds = Array.from(new Set([...getReadIds(), ...notifIds]));
  saveReadIds(readIds);
}
