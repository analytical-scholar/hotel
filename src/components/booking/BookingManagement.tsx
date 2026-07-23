import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { BookingWithDetails, BookingStatus } from "@/integrations/supabase/types";
import { getAllBookings, updateBookingStatus, deleteBooking } from "@/services/bookingService";
import { formatNaira } from "@/data/rooms";
import { Icon } from "@/components/site/Icon";

export function BookingManagement() {
  const { user, profile } = useAuth();
  const isSuperAdmin = profile?.role === "Super Admin";

  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<BookingWithDetails | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllBookings({
        status: activeFilter,
        searchQuery,
      });
      setBookings(data);
    } catch (err) {
      console.error("Failed to load bookings list:", err);
      toast.error("Failed to fetch reservations list");
    } finally {
      setLoading(false);
    }
  }, [activeFilter, searchQuery]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusChange = async (
    bookingId: string,
    newStatus: BookingStatus,
    reference: string,
  ) => {
    setUpdatingId(bookingId);
    try {
      await updateBookingStatus(bookingId, newStatus);
      toast.success(`Booking ${reference} updated to ${newStatus}`);
      fetchBookings();
      if (selectedBooking?.id === bookingId) {
        setSelectedBooking((prev) => (prev ? { ...prev, booking_status: newStatus } : null));
      }
    } catch (err) {
      console.error("Failed to update booking status:", err);
      toast.error("Status update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (bookingId: string, reference: string) => {
    if (
      !confirm(
        `PERMANENT DELETE: Are you sure you want to delete reservation ${reference}? This action cannot be undone.`,
      )
    ) {
      return;
    }

    setUpdatingId(bookingId);
    try {
      await deleteBooking(bookingId);
      toast.success(`Reservation ${reference} deleted permanently.`);
      fetchBookings();
      if (selectedBooking?.id === bookingId) {
        setSelectedBooking(null);
      }
    } catch (err) {
      console.error("Failed to delete booking:", err);
      toast.error("Deletion failed");
    } finally {
      setUpdatingId(null);
    }
  };

  // Compute metrics
  const totalBookings = bookings.length;
  const confirmedCount = bookings.filter((b) => b.booking_status === "Confirmed").length;
  const pendingCount = bookings.filter((b) => b.booking_status === "Pending Payment").length;
  const totalRevenue = bookings
    .filter((b) => b.booking_status !== "Cancelled")
    .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);

  return (
    <div className="space-y-8">
      {/* Metrics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
            Total Reservations
          </span>
          <p className="font-display text-2xl font-bold text-primary">{totalBookings}</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider block">
            Confirmed Stays
          </span>
          <p className="font-display text-2xl font-bold text-emerald-900">{confirmedCount}</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-amber-800 uppercase tracking-wider block">
            Pending Payment
          </span>
          <p className="font-display text-2xl font-bold text-amber-900">{pendingCount}</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-secondary uppercase tracking-wider block">
            Revenue Pipeline
          </span>
          <p className="font-display text-2xl font-bold text-secondary">
            {formatNaira(totalRevenue)}
          </p>
        </div>
      </div>

      {/* Header & Search Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-primary">
            Reservation Management Portal
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Real-time hotel inventory booking desk for Receptionists & Super Admins.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative min-w-[280px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ref, guest name, or suite..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-outline-variant/60 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-secondary text-primary"
          />
          <span className="absolute left-3 top-2.5 text-on-surface-variant">🔍</span>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {["All", "Pending Payment", "Confirmed", "Completed", "Cancelled"].map((status) => (
          <button
            key={status}
            onClick={() => setActiveFilter(status)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeFilter === status
                ? "bg-primary text-white shadow-2xs"
                : "bg-white border border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Reservations Table / Cards */}
      {loading ? (
        <div className="py-20 text-center space-y-3 bg-white rounded-2xl border border-outline-variant/60">
          <div className="w-8 h-8 border-3 border-secondary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-on-surface-variant font-medium">
            Loading reservations pipeline...
          </p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-outline-variant/60 space-y-2">
          <span className="text-3xl block">📋</span>
          <h3 className="font-display text-lg font-semibold text-primary">No Bookings Found</h3>
          <p className="text-xs text-on-surface-variant">
            No reservation records match the active filter criteria.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-outline-variant/60 rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant/40 text-[11px] font-bold text-primary uppercase tracking-wider">
                  <th className="py-3.5 px-4">Ref Code</th>
                  <th className="py-3.5 px-4">Guest</th>
                  <th className="py-3.5 px-4">Suite</th>
                  <th className="py-3.5 px-4">Check-In / Out</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-surface-container-low/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-secondary">
                      #{b.booking_reference}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-primary">
                        {b.guest?.full_name || "Guest"}
                      </div>
                      <div className="text-[11px] text-on-surface-variant">
                        {b.guest?.email || "N/A"}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-primary">
                        {b.room?.room_name || "Suite"}
                      </div>
                      <div className="text-[11px] text-on-surface-variant">
                        Suite #{b.room?.room_number} • {b.room?.room_type}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="text-primary font-medium">
                        {b.check_in_date} → {b.check_out_date}
                      </div>
                      <div className="text-[11px] text-on-surface-variant">
                        {b.total_nights} Night{b.total_nights > 1 ? "s" : ""}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-primary whitespace-nowrap">
                      {formatNaira(Number(b.total_amount))}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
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
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1">
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(b)}
                        className="px-2.5 py-1 bg-surface-container-high text-primary font-semibold text-[11px] rounded-lg hover:bg-outline-variant/30 transition-colors"
                      >
                        Inspect
                      </button>

                      {b.booking_status === "Pending Payment" && (
                        <button
                          type="button"
                          disabled={updatingId === b.id}
                          onClick={() => handleStatusChange(b.id, "Confirmed", b.booking_reference)}
                          className="px-2.5 py-1 bg-emerald-700 text-white font-semibold text-[11px] rounded-lg hover:bg-emerald-800 transition-colors disabled:opacity-50"
                        >
                          Confirm
                        </button>
                      )}

                      {b.booking_status === "Confirmed" && (
                        <button
                          type="button"
                          disabled={updatingId === b.id}
                          onClick={() => handleStatusChange(b.id, "Completed", b.booking_reference)}
                          className="px-2.5 py-1 bg-blue-700 text-white font-semibold text-[11px] rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-50"
                        >
                          Complete
                        </button>
                      )}

                      {isSuperAdmin && (
                        <button
                          type="button"
                          disabled={updatingId === b.id}
                          onClick={() => handleDelete(b.id, b.booking_reference)}
                          className="px-2 py-1 bg-rose-50 text-rose-700 font-semibold text-[11px] rounded-lg hover:bg-rose-100 transition-colors disabled:opacity-50"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Inspection Modal */}
      <AnimatePresence>
        {selectedBooking && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 md:p-8 space-y-6 shadow-2xl border border-outline-variant/60"
            >
              <div className="flex justify-between items-start border-b border-outline-variant/40 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-widest block">
                    Reservation Detail Inspect
                  </span>
                  <h3 className="font-mono text-xl font-bold text-primary">
                    #{selectedBooking.booking_reference}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="p-1 text-on-surface-variant hover:text-primary transition-colors text-lg"
                >
                  ✕
                </button>
              </div>

              {/* Guest & Suite Details */}
              <div className="space-y-4 text-xs">
                <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/40 space-y-1">
                  <span className="font-bold text-primary block">👤 Guest Information</span>
                  <p>Name: {selectedBooking.guest?.full_name || "N/A"}</p>
                  <p>Email: {selectedBooking.guest?.email || "N/A"}</p>
                  <p>Phone: {selectedBooking.guest?.phone_number || "Not provided"}</p>
                </div>

                <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/40 space-y-1">
                  <span className="font-bold text-primary block">🏨 Suite Details</span>
                  <p>
                    Suite: {selectedBooking.room?.room_name} (#{selectedBooking.room?.room_number})
                  </p>
                  <p>Type: {selectedBooking.room?.room_type}</p>
                  <p>Nightly Rate: {formatNaira(Number(selectedBooking.room_price))}</p>
                </div>

                <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/40 space-y-1">
                  <span className="font-bold text-primary block">📅 Stay Dates</span>
                  <p>Check-In: {selectedBooking.check_in_date}</p>
                  <p>Check-Out: {selectedBooking.check_out_date}</p>
                  <p>Total Nights: {selectedBooking.total_nights}</p>
                  <p>Occupants: {selectedBooking.number_of_guests} Guests</p>
                </div>

                {selectedBooking.special_requests && (
                  <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-amber-900 space-y-1">
                    <span className="font-bold block">📝 Guest Special Requests</span>
                    <p>{selectedBooking.special_requests}</p>
                  </div>
                )}

                <div className="flex justify-between items-baseline pt-2 text-sm font-bold text-primary">
                  <span>Total Amount:</span>
                  <span className="font-display text-xl text-secondary">
                    {formatNaira(Number(selectedBooking.total_amount))}
                  </span>
                </div>
              </div>

              {/* Status Update Quick Buttons */}
              <div className="pt-4 border-t border-outline-variant/40 space-y-2">
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
                  Change Status
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(
                        selectedBooking.id,
                        "Confirmed",
                        selectedBooking.booking_reference,
                      )
                    }
                    className="py-2 bg-emerald-700 text-white font-semibold text-xs rounded-xl hover:bg-emerald-800 transition-colors"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(
                        selectedBooking.id,
                        "Completed",
                        selectedBooking.booking_reference,
                      )
                    }
                    className="py-2 bg-blue-700 text-white font-semibold text-xs rounded-xl hover:bg-blue-800 transition-colors"
                  >
                    Complete
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(
                        selectedBooking.id,
                        "Cancelled",
                        selectedBooking.booking_reference,
                      )
                    }
                    className="py-2 bg-rose-700 text-white font-semibold text-xs rounded-xl hover:bg-rose-800 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
