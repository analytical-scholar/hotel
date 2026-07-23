import { supabase } from "@/integrations/supabase/client";
import {
  Profile,
  UserRole,
  BookingWithDetails,
  PaymentWithDetails,
} from "@/integrations/supabase/types";
import { getAllBookings } from "./bookingService";
import { getAllPayments } from "./paymentService";
import { getRoomsFromSupabase } from "./roomService";

export interface AuditLogItem {
  id: string;
  actor_id: string;
  actor_name: string;
  actor_role: UserRole;
  action_type:
    | "BOOKING_UPDATE"
    | "PAYMENT_VERIFY"
    | "ROOM_UPDATE"
    | "ROLE_CHANGE"
    | "SETTINGS_UPDATE"
    | "SYSTEM_EVENT";
  target_resource: string;
  details: string;
  created_at: string;
}

export interface HotelSettings {
  hotel_name: string;
  slogan: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  check_in_time: string;
  check_out_time: string;
  tax_rate_percent: number;
  currency_symbol: string;
  bank_name: string;
  bank_account_number: string;
  bank_account_name: string;
  cancellation_policy: string;
}

const SETTINGS_STORAGE_KEY = "skyline_hotel_settings_v1";
const AUDIT_LOG_STORAGE_KEY = "skyline_audit_logs_v1";

const DEFAULT_SETTINGS: HotelSettings = {
  hotel_name: "Skyline Suites & Resort",
  slogan: "Sanctuary of Luxury & Distinction",
  contact_email: "concierge@skylinesuites.com",
  contact_phone: "+234 800 759 5463",
  address: "Plot 12, Victoria Island Executive Boulevard, Lagos, Nigeria",
  check_in_time: "15:00",
  check_out_time: "11:00",
  tax_rate_percent: 7.5,
  currency_symbol: "₦",
  bank_name: "Guaranty Trust Bank (GTB)",
  bank_account_number: "0123456789",
  bank_account_name: "Skyline Suites Hospitality Ltd",
  cancellation_policy:
    "Free cancellation up to 48 hours prior to check-in. Cancellations within 48 hours incur a 1-night room charge.",
};

// --- USER & STAFF MANAGEMENT ---

export async function getAllProfiles(
  searchQuery?: string,
  roleFilter?: string,
): Promise<Profile[]> {
  try {
    let query = supabase.from("profiles").select("*").order("created_at", { ascending: false });

    if (roleFilter && roleFilter !== "All") {
      query = query.eq("role", roleFilter as UserRole);
    }

    if (searchQuery && searchQuery.trim()) {
      const q = `%${searchQuery.trim()}%`;
      query = query.or(`full_name.ilike.${q},email.ilike.${q},phone_number.ilike.${q}`);
    }

    const { data, error } = await query;
    if (error) {
      console.warn("Supabase query error on profiles, falling back to basic query:", error);
      const fallback = await supabase.from("profiles").select("*");
      return fallback.data || [];
    }
    return data || [];
  } catch (err) {
    console.error("Failed to fetch profiles:", err);
    return [];
  }
}

export async function updateUserRole(
  userId: string,
  newRole: UserRole,
  actorName: string = "Super Admin",
): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .update({ role: newRole, updated_at: new Date().toISOString() })
    .eq("id", userId);

  if (error) {
    throw new Error(error.message || "Failed to update user role");
  }

  logAuditEvent({
    actor_id: userId,
    actor_name: actorName,
    actor_role: "Super Admin",
    action_type: "ROLE_CHANGE",
    target_resource: `User Profile ID: ${userId}`,
    details: `Updated user role permissions to '${newRole}'`,
  });
}

export async function updateProfileDetails(
  userId: string,
  updates: { full_name?: string; phone_number?: string; role?: UserRole },
): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", userId);

  if (error) {
    throw new Error(error.message || "Failed to update profile details");
  }
}

// --- HOTEL SETTINGS MANAGEMENT ---

export function getHotelSettings(): HotelSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
  if (!stored) return DEFAULT_SETTINGS;
  try {
    return JSON.parse(stored);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveHotelSettings(
  settings: HotelSettings,
  actorName: string = "Super Admin",
): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }
  logAuditEvent({
    actor_id: "admin",
    actor_name: actorName,
    actor_role: "Super Admin",
    action_type: "SETTINGS_UPDATE",
    target_resource: "Hotel Configuration Settings",
    details: `Updated hotel parameters, tax rates (${settings.tax_rate_percent}%), and bank transfer account details.`,
  });
}

// --- AUDIT LOGS MANAGEMENT ---

export function getAuditLogs(): AuditLogItem[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(AUDIT_LOG_STORAGE_KEY);
  if (!stored) {
    // Generate initial sample audit logs if empty
    const initialLogs: AuditLogItem[] = [
      {
        id: "log-1",
        actor_id: "system",
        actor_name: "System Kernel",
        actor_role: "Super Admin",
        action_type: "SYSTEM_EVENT",
        target_resource: "Database Cluster",
        details: "Staff portal RBAC and security audit subsystem initialized.",
        created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
      },
      {
        id: "log-2",
        actor_id: "staff-1",
        actor_name: "Front Desk Reception",
        actor_role: "Receptionist",
        action_type: "BOOKING_UPDATE",
        target_resource: "Reservation #SKY-8821",
        details: "Verified guest credentials and confirmed stay check-in date.",
        created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
      },
      {
        id: "log-3",
        actor_id: "admin-1",
        actor_name: "Executive Management",
        actor_role: "Super Admin",
        action_type: "SETTINGS_UPDATE",
        target_resource: "Hotel Settings",
        details: "Verified bank transfer payment gateway settings and tax rates.",
        created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
      },
    ];
    localStorage.setItem(AUDIT_LOG_STORAGE_KEY, JSON.stringify(initialLogs));
    return initialLogs;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function logAuditEvent(event: Omit<AuditLogItem, "id" | "created_at">): void {
  if (typeof window === "undefined") return;
  const currentLogs = getAuditLogs();
  const newLog: AuditLogItem = {
    ...event,
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    created_at: new Date().toISOString(),
  };
  const updated = [newLog, ...currentLogs].slice(0, 200); // Keep last 200 logs
  localStorage.setItem(AUDIT_LOG_STORAGE_KEY, JSON.stringify(updated));
}

// --- ANALYTICS & RECHARTS METRICS ---

export interface AnalyticsSummary {
  totalRevenue: number;
  confirmedRevenue: number;
  occupancyRate: number;
  activeBookingsCount: number;
  pendingVerificationsCount: number;
  totalRoomsCount: number;
  availableRoomsCount: number;
  totalUsersCount: number;
  revenueByMonth: { month: string; revenue: number; bookings: number }[];
  occupancyByRoomType: { roomType: string; occupancyPercent: number; count: number }[];
  roomCategoryShare: { name: string; value: number }[];
  paymentStatusDistribution: { status: string; count: number; amount: number }[];
}

export async function getAnalyticsOverview(): Promise<AnalyticsSummary> {
  const [bookings, payments, rooms, profiles] = await Promise.all([
    getAllBookings({ status: "All" }),
    getAllPayments({ status: "All" }),
    getRoomsFromSupabase(),
    getAllProfiles(),
  ]);

  const totalRoomsCount = rooms.length || 1;
  const occupiedRoomsCount = rooms.filter((r) => r.status === "Occupied").length;
  const availableRoomsCount = rooms.filter((r) => r.status === "Available").length;
  const occupancyRate = Math.round((occupiedRoomsCount / totalRoomsCount) * 100);

  const totalRevenue = payments
    .filter((p) => p.payment_status === "Successful")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const confirmedRevenue = bookings
    .filter((b) => b.booking_status === "Confirmed" || b.booking_status === "Completed")
    .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);

  const activeBookingsCount = bookings.filter(
    (b) => b.booking_status === "Confirmed" || b.booking_status === "Pending Payment",
  ).length;

  const pendingVerificationsCount = payments.filter(
    (p) => p.payment_status === "Pending" && p.payment_method === "Bank Transfer",
  ).length;

  // Revenue by Month (last 6 months)
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const now = new Date();
  const revenueByMonthMap: { [key: string]: { revenue: number; bookings: number } } = {};

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
    revenueByMonthMap[key] = { revenue: 0, bookings: 0 };
  }

  payments.forEach((p) => {
    if (p.payment_status === "Successful" && p.created_at) {
      const d = new Date(p.created_at);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
      if (revenueByMonthMap[key]) {
        revenueByMonthMap[key].revenue += Number(p.amount || 0);
      }
    }
  });

  bookings.forEach((b) => {
    if (b.created_at) {
      const d = new Date(b.created_at);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
      if (revenueByMonthMap[key]) {
        revenueByMonthMap[key].bookings += 1;
      }
    }
  });

  const revenueByMonth = Object.entries(revenueByMonthMap).map(([month, data]) => ({
    month,
    revenue: data.revenue,
    bookings: data.bookings,
  }));

  // Occupancy by Room Type
  const roomTypeMap: { [key: string]: { total: number; occupied: number } } = {};
  rooms.forEach((r) => {
    if (!roomTypeMap[r.room_type]) {
      roomTypeMap[r.room_type] = { total: 0, occupied: 0 };
    }
    roomTypeMap[r.room_type].total += 1;
    if (r.status === "Occupied") {
      roomTypeMap[r.room_type].occupied += 1;
    }
  });

  const occupancyByRoomType = Object.entries(roomTypeMap).map(([type, data]) => ({
    roomType: type,
    occupancyPercent: Math.round((data.occupied / (data.total || 1)) * 100),
    count: data.total,
  }));

  // Room Category Share
  const roomCategoryShare = Object.entries(roomTypeMap).map(([type, data]) => ({
    name: type,
    value: data.total,
  }));

  // Payment Status Distribution
  const paymentStatusMap: { [key: string]: { count: number; amount: number } } = {
    Successful: { count: 0, amount: 0 },
    Pending: { count: 0, amount: 0 },
    Failed: { count: 0, amount: 0 },
    Cancelled: { count: 0, amount: 0 },
  };

  payments.forEach((p) => {
    const status = p.payment_status || "Pending";
    if (!paymentStatusMap[status]) {
      paymentStatusMap[status] = { count: 0, amount: 0 };
    }
    paymentStatusMap[status].count += 1;
    paymentStatusMap[status].amount += Number(p.amount || 0);
  });

  const paymentStatusDistribution = Object.entries(paymentStatusMap).map(([status, data]) => ({
    status,
    count: data.count,
    amount: data.amount,
  }));

  return {
    totalRevenue,
    confirmedRevenue,
    occupancyRate,
    activeBookingsCount,
    pendingVerificationsCount,
    totalRoomsCount,
    availableRoomsCount,
    totalUsersCount: profiles.length,
    revenueByMonth,
    occupancyByRoomType,
    roomCategoryShare,
    paymentStatusDistribution,
  };
}

// --- FINANCIAL REPORTS & EXPORT ---

export interface FinancialReportRow {
  reference: string;
  guest_name: string;
  method: string;
  amount: number;
  tax_amount: number;
  net_amount: number;
  status: string;
  date: string;
}

export async function getFinancialReportData(period: "daily" | "weekly" | "monthly" | "ytd") {
  const payments = await getAllPayments({ status: "All" });
  const settings = getHotelSettings();
  const taxRate = settings.tax_rate_percent / 100;

  const now = new Date();
  let startDate = new Date();

  if (period === "daily") {
    startDate.setHours(0, 0, 0, 0);
  } else if (period === "weekly") {
    startDate.setDate(now.getDate() - 7);
  } else if (period === "monthly") {
    startDate.setMonth(now.getMonth() - 1);
  } else if (period === "ytd") {
    startDate = new Date(now.getFullYear(), 0, 1);
  }

  const filteredPayments = payments.filter((p) => new Date(p.created_at) >= startDate);

  const reportRows: FinancialReportRow[] = filteredPayments.map((p) => {
    const amount = Number(p.amount || 0);
    const tax = amount * taxRate;
    const net = amount - tax;

    return {
      reference: p.payment_reference,
      guest_name: p.guest?.full_name || p.booking?.guest?.full_name || "Valued Guest",
      method: p.payment_method,
      amount,
      tax_amount: tax,
      net_amount: net,
      status: p.payment_status,
      date: new Date(p.created_at).toLocaleDateString("en-NG", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    };
  });

  const totalGrossRevenue = reportRows
    .filter((r) => r.status === "Successful")
    .reduce((sum, r) => sum + r.amount, 0);

  const totalTaxes = reportRows
    .filter((r) => r.status === "Successful")
    .reduce((sum, r) => sum + r.tax_amount, 0);

  const totalNetRevenue = totalGrossRevenue - totalTaxes;

  return {
    rows: reportRows,
    totalGrossRevenue,
    totalTaxes,
    totalNetRevenue,
    periodLabel: period.toUpperCase(),
  };
}
