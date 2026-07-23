import { useState, useEffect, useCallback } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { BookingWithDetails, BookingStatus } from "@/integrations/supabase/types";
import { getGuestBookings, updateBookingStatus } from "@/services/bookingService";
import { formatNaira } from "@/data/rooms";
import { Icon } from "@/components/site/Icon";

export function BookingHistory() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getGuestBookings(user.id);
      setBookings(data);
    } catch (err) {
      console.error("Failed to fetch guest bookings:", err);
      toast.error("Failed to load reservations history");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancelBooking = async (bookingId: string, reference: string) => {
    if (!confirm(`Are you sure you want to cancel reservation ${reference}?`)) {
      return;
    }

    setCancellingId(bookingId);
    try {
      await updateBookingStatus(bookingId, "Cancelled");
      toast.success(`Reservation ${reference} cancelled successfully.`);
      fetchBookings();
    } catch (err) {
      console.error("Failed to cancel booking:", err);
      toast.error("Could not cancel reservation");
    } finally {
      setCancellingId(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesFilter = activeFilter === "All" || b.booking_status === activeFilter;

    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !query ||
      b.booking_reference.toLowerCase().includes(query) ||
      (b.room?.room_name && b.room.room_name.toLowerCase().includes(query));

    return matchesFilter && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-primary">
            My Reservations & Stays
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Track active reservations, view stay invoices, and manage past itineraries.
          </p>
        </div>

        <Link
          to="/rooms"
          className="px-4 py-2 bg-primary text-white font-semibold rounded-xl text-xs uppercase tracking-wider hover:bg-primary-container transition-colors shadow-2xs self-start sm:self-auto flex items-center gap-1.5"
        >
          <span>Book New Suite</span>
          <Icon name="add" size={16} />
        </Link>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {["All", "Pending Payment", "Confirmed", "Completed", "Cancelled"].map((status) => (
            <button
              key={status}
              onClick={() => setActiveFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === status
                  ? "bg-primary text-white shadow-2xs"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative min-w-[240px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reference or suite..."
            className="w-full pl-9 pr-4 py-2 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-secondary text-primary"
          />
          <span className="absolute left-3 top-2.5 text-on-surface-variant">🔍</span>
        </div>
      </div>

      {/* List Content */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-secondary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-on-surface-variant font-medium">
            Fetching reservation records...
          </p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="py-16 text-center bg-surface-container-low rounded-2xl border border-dashed border-outline-variant/60 space-y-4 px-4">
          <span className="text-4xl block">🛎️</span>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="font-display text-lg font-semibold text-primary">
              No Reservations Found
            </h3>
            <p className="text-xs text-on-surface-variant">
              {searchQuery || activeFilter !== "All"
                ? "No stay history matches your filter parameters."
                : "You have no active or upcoming reservations recorded yet."}
            </p>
          </div>
          <Link
            to="/rooms"
            className="inline-block px-5 py-2 bg-secondary text-primary font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-secondary-container transition-colors"
          >
            Explore Accommodations
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => {
            const roomImage =
              b.room?.room_images && b.room.room_images.length > 0
                ? b.room.room_images[0].image_url
                : "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80";

            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-outline-variant/60 rounded-2xl p-5 md:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                {/* Room Info & Thumbnail */}
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={roomImage}
                    alt={b.room?.room_name || "Suite"}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-outline-variant/40"
                  />

                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded">
                        #{b.booking_reference}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          b.booking_status === "Pending Payment"
                            ? "bg-amber-100 text-amber-900 border border-amber-300"
                            : b.booking_status === "Confirmed"
                              ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                              : b.booking_status === "Completed"
                                ? "bg-blue-100 text-blue-900 border border-blue-300"
                                : "bg-rose-100 text-rose-900 border border-rose-300"
                        }`}
                      >
                        {b.booking_status}
                      </span>
                    </div>

                    <h4 className="font-display text-base font-semibold text-primary truncate">
                      {b.room?.room_name || "Skyline Suite"}
                    </h4>

                    <p className="text-xs text-on-surface-variant flex items-center gap-2 flex-wrap">
                      <span>
                        📅 {b.check_in_date} → {b.check_out_date}
                      </span>
                      <span>•</span>
                      <span>
                        {b.total_nights} Night{b.total_nights > 1 ? "s" : ""}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Pricing & Actions */}
                <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-outline-variant/30">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                      Total Stay Amount
                    </span>
                    <span className="font-display text-lg font-bold text-primary">
                      {formatNaira(Number(b.total_amount))}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {b.booking_status === "Pending Payment" && (
                      <Link
                        to="/payment/$bookingId"
                        params={{ bookingId: b.id }}
                        className="px-3.5 py-2 bg-secondary text-primary font-bold text-xs rounded-xl hover:bg-secondary-container transition-colors shadow-2xs flex items-center gap-1"
                      >
                        <span>💳 Pay Now</span>
                      </Link>
                    )}

                    {b.booking_status === "Confirmed" && (
                      <Link
                        to="/payment/$bookingId"
                        params={{ bookingId: b.id }}
                        className="px-3.5 py-2 bg-emerald-800 text-white font-bold text-xs rounded-xl hover:bg-emerald-900 transition-colors shadow-2xs flex items-center gap-1"
                      >
                        <span>🧾 Receipt</span>
                      </Link>
                    )}

                    <Link
                      to="/booking/$id"
                      params={{ id: b.id }}
                      className="px-3 py-2 bg-surface-container-high text-primary font-semibold text-xs rounded-xl hover:bg-outline-variant/30 transition-colors"
                    >
                      Details
                    </Link>

                    {(b.booking_status === "Pending Payment" ||
                      b.booking_status === "Confirmed") && (
                      <button
                        type="button"
                        disabled={cancellingId === b.id}
                        onClick={() => handleCancelBooking(b.id, b.booking_reference)}
                        className="px-3 py-2 bg-rose-50 text-rose-800 font-semibold text-xs rounded-xl hover:bg-rose-100 transition-colors disabled:opacity-50"
                      >
                        {cancellingId === b.id ? "..." : "Cancel"}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
