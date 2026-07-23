import { useState, useMemo } from "react";
import { DateFilterOption, downloadReportCSV, exportReportToPDF } from "@/services/reportsService";
import { formatNaira } from "@/data/rooms";
import {
  BookingWithDetails,
  PaymentWithDetails,
  DbRoom,
  Profile,
} from "@/integrations/supabase/types";
import { GuestReview } from "@/services/reviewService";

export type ReportCategory =
  | "daily_bookings"
  | "weekly_bookings"
  | "monthly_bookings"
  | "room_occupancy"
  | "revenue_summary"
  | "guest_activity"
  | "payment_report"
  | "review_report"
  | "staff_activity";

interface OperationalReportsTableProps {
  isSuperAdmin: boolean;
  staffName: string;
  bookings: BookingWithDetails[];
  payments: PaymentWithDetails[];
  rooms: DbRoom[];
  profiles: Profile[];
  reviews: GuestReview[];
  auditLogs: Record<string, unknown>[];
  dateFilter: DateFilterOption;
  onDateFilterChange: (df: DateFilterOption) => void;
  customStartDate?: Date;
  customEndDate?: Date;
  onCustomDateChange?: (start?: Date, end?: Date) => void;
}

export function OperationalReportsTable({
  isSuperAdmin,
  staffName,
  bookings,
  payments,
  rooms,
  profiles,
  reviews,
  auditLogs,
  dateFilter,
  onDateFilterChange,
  customStartDate,
  customEndDate,
  onCustomDateChange,
}: OperationalReportsTableProps) {
  const [activeReportCategory, setActiveReportCategory] =
    useState<ReportCategory>("daily_bookings");
  const [searchQuery, setSearchQuery] = useState("");

  // Available report options depending on role (RBAC)
  const reportOptions: { id: ReportCategory; label: string; superAdminOnly?: boolean }[] = [
    { id: "daily_bookings", label: "Daily Bookings" },
    { id: "weekly_bookings", label: "Weekly Bookings" },
    { id: "monthly_bookings", label: "Monthly Bookings" },
    { id: "room_occupancy", label: "Room Occupancy" },
    { id: "revenue_summary", label: "Revenue Summary", superAdminOnly: true },
    { id: "guest_activity", label: "Guest Activity" },
    { id: "payment_report", label: "Payment Report" },
    { id: "review_report", label: "Review Report" },
    { id: "staff_activity", label: "Staff Activity", superAdminOnly: true },
  ];

  const allowedReportOptions = reportOptions.filter((opt) => !opt.superAdminOnly || isSuperAdmin);

  // Compute table headers and rows dynamically based on selected report category
  const reportData = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    if (
      activeReportCategory === "daily_bookings" ||
      activeReportCategory === "weekly_bookings" ||
      activeReportCategory === "monthly_bookings"
    ) {
      const headers = [
        "Ref #",
        "Guest Name",
        "Suite",
        "Check-In",
        "Check-Out",
        "Amount",
        "Status",
        "Date Booked",
      ];
      const rows = bookings
        .filter((b) => {
          if (!q) return true;
          const ref = b.booking_reference?.toLowerCase() || "";
          const guest = (b.guest?.full_name || b.guest_name || "").toLowerCase();
          const room = (b.room?.room_number || b.room?.room_type || "").toLowerCase();
          return ref.includes(q) || guest.includes(q) || room.includes(q);
        })
        .map((b) => [
          b.booking_reference,
          b.guest?.full_name || b.guest_name || "Valued Guest",
          `${b.room?.room_number ? `#${b.room.room_number} ` : ""}${b.room?.room_type || "Deluxe Suite"}`,
          b.check_in_date,
          b.check_out_date,
          formatNaira(b.total_amount),
          b.booking_status,
          new Date(b.created_at).toLocaleDateString("en-NG"),
        ]);
      return {
        headers,
        rows,
        title: `${activeReportCategory.replace("_", " ").toUpperCase()} REPORT`,
      };
    }

    if (activeReportCategory === "room_occupancy") {
      const headers = ["Room #", "Suite Type", "Status", "Price / Night", "Capacity", "Floor"];
      const rows = rooms
        .filter((r) => {
          if (!q) return true;
          return (
            r.room_number?.toLowerCase().includes(q) ||
            r.room_type?.toLowerCase().includes(q) ||
            r.status?.toLowerCase().includes(q)
          );
        })
        .map((r) => [
          `#${r.room_number}`,
          r.room_type,
          r.status,
          formatNaira(r.price_per_night),
          `${r.max_occupancy} Guests`,
          `Floor ${r.floor_number || 1}`,
        ]);
      return { headers, rows, title: "ROOM OCCUPANCY & UTILIZATION REPORT" };
    }

    if (activeReportCategory === "revenue_summary") {
      const headers = [
        "Payment Ref",
        "Guest Name",
        "Method",
        "Gross Amount",
        "Est. Tax (7.5%)",
        "Net Revenue",
        "Status",
        "Settlement Date",
      ];
      const rows = payments
        .filter((p) => {
          if (!q) return true;
          const ref = p.payment_reference?.toLowerCase() || "";
          const guest = (p.guest?.full_name || p.booking?.guest?.full_name || "").toLowerCase();
          return ref.includes(q) || guest.includes(q);
        })
        .map((p) => {
          const amt = Number(p.amount || 0);
          const tax = amt * 0.075;
          const net = amt - tax;
          return [
            p.payment_reference,
            p.guest?.full_name || p.booking?.guest?.full_name || "Valued Guest",
            p.payment_method,
            formatNaira(amt),
            formatNaira(tax),
            formatNaira(net),
            p.payment_status,
            new Date(p.created_at).toLocaleDateString("en-NG"),
          ];
        });
      return { headers, rows, title: "FINANCIAL REVENUE & TAX AUDIT SUMMARY" };
    }

    if (activeReportCategory === "guest_activity") {
      const headers = ["Guest ID", "Full Name", "Email", "Phone", "Role", "Registered Date"];
      const rows = profiles
        .filter((prof) => {
          if (!q) return true;
          return (
            prof.full_name?.toLowerCase().includes(q) ||
            prof.email?.toLowerCase().includes(q) ||
            prof.phone_number?.toLowerCase().includes(q)
          );
        })
        .map((prof) => [
          prof.id.slice(0, 8),
          prof.full_name || "Guest User",
          prof.email || "N/A",
          prof.phone_number || "N/A",
          prof.role,
          new Date(prof.created_at).toLocaleDateString("en-NG"),
        ]);
      return { headers, rows, title: "GUEST PROFILE & ACTIVITY AUDIT REPORT" };
    }

    if (activeReportCategory === "payment_report") {
      const headers = ["Ref #", "Guest", "Method", "Amount", "Status", "Transaction Date"];
      const rows = payments
        .filter((p) => {
          if (!q) return true;
          return (
            p.payment_reference?.toLowerCase().includes(q) ||
            (p.guest?.full_name || "").toLowerCase().includes(q)
          );
        })
        .map((p) => [
          p.payment_reference,
          p.guest?.full_name || p.booking?.guest?.full_name || "Valued Guest",
          p.payment_method,
          formatNaira(p.amount),
          p.payment_status,
          new Date(p.created_at).toLocaleDateString("en-NG"),
        ]);
      return { headers, rows, title: "PAYMENT TRANSACTIONS & GATEWAY REPORT" };
    }

    if (activeReportCategory === "review_report") {
      const headers = ["Review ID", "Suite Name", "Rating", "Title & Comment", "Published Date"];
      const rows = reviews
        .filter((rev) => {
          if (!q) return true;
          return (
            rev.room_name?.toLowerCase().includes(q) ||
            rev.title?.toLowerCase().includes(q) ||
            rev.comment?.toLowerCase().includes(q)
          );
        })
        .map((rev) => [
          rev.id.slice(0, 8),
          rev.room_name,
          `${rev.rating} ⭐`,
          `"${rev.title}" - ${rev.comment.slice(0, 50)}...`,
          new Date(rev.created_at).toLocaleDateString("en-NG"),
        ]);
      return { headers, rows, title: "GUEST FEEDBACK & REVIEW AUDIT REPORT" };
    }

    if (activeReportCategory === "staff_activity") {
      const headers = [
        "Timestamp",
        "Staff Member",
        "Role",
        "Action",
        "Target Resource",
        "Audit Details",
      ];
      const rows = auditLogs
        .filter((l) => {
          if (!q) return true;
          return (
            l.actor_name?.toLowerCase().includes(q) ||
            l.target_resource?.toLowerCase().includes(q) ||
            l.details?.toLowerCase().includes(q)
          );
        })
        .map((l) => [
          new Date(l.created_at).toLocaleString("en-NG"),
          l.actor_name,
          l.actor_role,
          l.action_type,
          l.target_resource,
          l.details,
        ]);
      return { headers, rows, title: "STAFF OPERATIONS & AUDIT TRAIL REPORT" };
    }

    return { headers: [], rows: [], title: "OPERATIONAL REPORT" };
  }, [activeReportCategory, searchQuery, bookings, payments, rooms, profiles, reviews, auditLogs]);

  const handleExportCSV = () => {
    downloadReportCSV(reportData.title, reportData.headers, reportData.rows, staffName);
  };

  const handleExportPDF = () => {
    exportReportToPDF(
      reportData.title,
      reportData.headers,
      reportData.rows,
      dateFilter.toUpperCase(),
      staffName,
    );
  };

  return (
    <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-5">
      {/* Top Header & Export Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-primary font-display flex items-center gap-2">
            📊 Operational & Financial Reports Engine
          </h3>
          <p className="text-xs text-on-surface-variant">
            Generate, filter, search, and export high-precision executive reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            📥 Export CSV / Excel
          </button>
          <button
            onClick={handleExportPDF}
            className="px-3.5 py-1.5 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors shadow-2xs flex items-center gap-1.5"
          >
            🖨️ Print / Download PDF
          </button>
        </div>
      </div>

      {/* Category Tabs & Filter Controls */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        {/* Category selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          {allowedReportOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setActiveReportCategory(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                activeReportCategory === opt.id
                  ? "bg-primary text-white shadow-2xs"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Date Filter & Search Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs pointer-events-none">
              🔍
            </span>
            <input
              type="text"
              placeholder="Search by Guest, Booking Ref (#SKY-...), Room, or Staff..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-slate-50/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Date Filter Preset Dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-600 whitespace-nowrap">Period:</span>
            <select
              value={dateFilter}
              onChange={(e) => onDateFilterChange(e.target.value as DateFilterOption)}
              className="px-3 py-1.5 text-xs font-bold border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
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
      </div>

      {/* Table Data Display */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900 text-white font-bold uppercase text-[10px] tracking-wider">
            <tr>
              {reportData.headers.map((h) => (
                <th key={h} className="py-3 px-3.5">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reportData.rows.length === 0 ? (
              <tr>
                <td
                  colSpan={reportData.headers.length || 1}
                  className="py-8 text-center text-slate-500 italic"
                >
                  No matching report records found for the selected filter or search term.
                </td>
              </tr>
            ) : (
              reportData.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/80 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="py-2.5 px-3.5 text-slate-800 font-medium">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer Stats */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
        <span>Showing {reportData.rows.length} total rows</span>
        <span>Generated by {staffName}</span>
      </div>
    </div>
  );
}
