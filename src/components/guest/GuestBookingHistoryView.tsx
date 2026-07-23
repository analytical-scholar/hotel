import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookingWithDetails } from "@/integrations/supabase/types";
import { formatNaira } from "@/data/rooms";

interface GuestBookingHistoryViewProps {
  bookings: BookingWithDetails[];
  loading: boolean;
}

export function GuestBookingHistoryView({ bookings, loading }: GuestBookingHistoryViewProps) {
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredBookings = bookings.filter((b) => {
    const matchesFilter = activeFilter === "All" || b.booking_status === activeFilter;

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      b.booking_reference.toLowerCase().includes(q) ||
      (b.room?.room_name && b.room.room_name.toLowerCase().includes(q));

    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="py-16 text-center text-xs text-on-surface-variant flex items-center justify-center gap-2">
        <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span>Loading full reservation history...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-primary">Booking History</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Complete record of all active, historical, and cancelled stays at Skyline Suites.
          </p>
        </div>

        {/* Search */}
        <div className="relative min-w-[260px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reference (e.g. SKY-...) or suite..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
          />
          <span className="absolute left-3 top-2.5 text-on-surface-variant">🔍</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {["All", "Confirmed", "Completed", "Pending Payment", "Cancelled"].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActiveFilter(status)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeFilter === status
                ? "bg-primary text-white shadow-sm"
                : "bg-white border border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* History Table */}
      {filteredBookings.length === 0 ? (
        <div className="py-12 text-center space-y-2 bg-surface-container-low rounded-2xl border border-outline-variant/40 p-6">
          <p className="text-sm font-semibold text-primary">
            No booking records match your criteria
          </p>
          <p className="text-xs text-on-surface-variant">
            Try adjusting your status filter or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-outline-variant/60 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-container-low text-on-surface-variant uppercase text-[10px] font-bold border-b border-outline-variant/40">
              <tr>
                <th className="p-3.5">Booking Ref</th>
                <th className="p-3.5">Suite Name</th>
                <th className="p-3.5">Check-In</th>
                <th className="p-3.5">Check-Out</th>
                <th className="p-3.5">Nights</th>
                <th className="p-3.5">Total Amount</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 text-on-surface-variant">
              {filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-primary">{b.booking_reference}</td>
                  <td className="p-3.5 font-semibold text-primary">
                    {b.room?.room_name || "Suite"}
                  </td>
                  <td className="p-3.5 text-[11px]">{b.check_in_date}</td>
                  <td className="p-3.5 text-[11px]">{b.check_out_date}</td>
                  <td className="p-3.5 font-semibold">{b.total_nights} Night(s)</td>
                  <td className="p-3.5 font-mono font-bold text-primary">
                    {formatNaira(b.total_amount)}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        b.booking_status === "Confirmed"
                          ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                          : b.booking_status === "Pending Payment"
                            ? "bg-amber-100 text-amber-900 border border-amber-300"
                            : b.booking_status === "Completed"
                              ? "bg-blue-100 text-blue-900 border border-blue-300"
                              : "bg-rose-100 text-rose-900 border border-rose-300"
                      }`}
                    >
                      {b.booking_status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <Link
                      to="/booking/$id"
                      params={{ id: b.id }}
                      className="px-3 py-1 bg-surface-container-high text-primary hover:bg-outline-variant/30 font-semibold rounded-lg text-[11px] inline-block transition-colors"
                    >
                      Details
                    </Link>

                    {b.booking_status === "Confirmed" && (
                      <Link
                        to="/payment/$bookingId"
                        params={{ bookingId: b.id }}
                        className="px-3 py-1 bg-emerald-800 text-white font-semibold rounded-lg text-[11px] inline-block hover:bg-emerald-900 transition-colors"
                      >
                        Receipt
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
