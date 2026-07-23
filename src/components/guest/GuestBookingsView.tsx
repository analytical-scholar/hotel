import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { BookingWithDetails } from "@/integrations/supabase/types";
import { formatNaira } from "@/data/rooms";

interface GuestBookingsViewProps {
  bookings: BookingWithDetails[];
  loading: boolean;
  onContactSupport: () => void;
}

export function GuestBookingsView({ bookings, loading, onContactSupport }: GuestBookingsViewProps) {
  const [selectedBooking, setSelectedBooking] = useState<BookingWithDetails | null>(null);

  // Active bookings are Confirmed or Pending Payment
  const activeBookings = bookings.filter(
    (b) => b.booking_status === "Confirmed" || b.booking_status === "Pending Payment",
  );

  if (loading) {
    return (
      <div className="py-16 text-center text-xs text-on-surface-variant flex items-center justify-center gap-2">
        <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span>Loading active reservations...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-primary">Active Reservations</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Manage your upcoming stay schedules, view suite amenities, and access receipts.
          </p>
        </div>

        <Link
          to="/rooms"
          className="px-4 py-2 bg-secondary text-primary font-bold text-xs rounded-xl hover:bg-secondary-container transition-colors shadow-2xs whitespace-nowrap"
        >
          + Reserve Another Suite
        </Link>
      </div>

      {activeBookings.length === 0 ? (
        <div className="py-16 text-center space-y-4 bg-surface-container-low rounded-2xl border border-outline-variant/40 p-8">
          <div className="w-14 h-14 rounded-full bg-amber-500/10 text-amber-900 flex items-center justify-center mx-auto text-2xl font-bold">
            🛎️
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-lg font-bold text-primary">No Active Stays</h3>
            <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
              You do not have any active or upcoming reservations at Skyline Suites right now.
            </p>
          </div>
          <Link
            to="/rooms"
            className="inline-block px-6 py-2.5 bg-primary text-white font-bold text-xs rounded-xl hover:bg-primary-container transition-colors shadow-sm"
          >
            Explore Luxury Suites →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeBookings.map((b) => {
            const isConfirmed = b.booking_status === "Confirmed";
            const isPending = b.booking_status === "Pending Payment";

            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-outline-variant/60 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                {/* Header Image or Room Banner */}
                <div className="relative h-44 bg-surface-container-high overflow-hidden">
                  {b.room?.room_images?.[0]?.image_url ? (
                    <img
                      src={b.room.room_images[0].image_url}
                      alt={b.room.room_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-r from-primary to-primary-container flex items-center justify-center text-white font-display font-bold text-xl">
                      Skyline Luxury Suite
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  <div className="absolute top-3 left-3">
                    <span className="font-mono text-[11px] font-bold px-3 py-1 bg-black/60 text-amber-300 rounded-full backdrop-blur-xs border border-white/20">
                      REF: {b.booking_reference}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        isConfirmed
                          ? "bg-emerald-500 text-white shadow-sm"
                          : "bg-amber-500 text-slate-950 shadow-sm"
                      }`}
                    >
                      {b.booking_status}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                      {b.room?.room_type || "Executive Suite"}
                    </span>
                    <h3 className="font-display text-xl font-bold">
                      {b.room?.room_name || "Suite"}
                    </h3>
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-5 space-y-4 flex-1">
                  <div className="grid grid-cols-2 gap-3 text-xs bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/30">
                    <div>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase block">
                        Check-In Date
                      </span>
                      <span className="font-bold text-primary">{b.check_in_date}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase block">
                        Check-Out Date
                      </span>
                      <span className="font-bold text-primary">{b.check_out_date}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase block">
                        Stay Duration
                      </span>
                      <span className="font-semibold text-primary">{b.total_nights} Night(s)</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase block">
                        Guests Accommodated
                      </span>
                      <span className="font-semibold text-primary">
                        {b.number_of_guests} Guest(s)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase block">
                        Total Rate
                      </span>
                      <span className="font-display text-lg font-bold text-secondary font-mono">
                        {formatNaira(b.total_amount)}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase block">
                        Payment Status
                      </span>
                      <span
                        className={`text-xs font-bold ${
                          isConfirmed ? "text-emerald-800" : "text-amber-800"
                        }`}
                      >
                        {isConfirmed ? "✓ Paid & Confirmed" : "⏳ Awaiting Payment"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="px-5 py-3.5 bg-surface-container-low border-t border-outline-variant/40 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(b)}
                      className="px-3 py-1.5 bg-primary text-white font-bold text-[11px] rounded-lg hover:bg-primary-container transition-colors"
                    >
                      View Details
                    </button>

                    {isPending && (
                      <Link
                        to="/payment/$bookingId"
                        params={{ bookingId: b.id }}
                        className="px-3 py-1.5 bg-secondary text-primary font-bold text-[11px] rounded-lg hover:bg-secondary-container transition-colors"
                      >
                        💳 Pay Now
                      </Link>
                    )}

                    {isConfirmed && (
                      <Link
                        to="/payment/$bookingId"
                        params={{ bookingId: b.id }}
                        className="px-3 py-1.5 bg-emerald-800 text-white font-bold text-[11px] rounded-lg hover:bg-emerald-900 transition-colors"
                      >
                        🧾 Receipt
                      </Link>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onContactSupport}
                    className="text-[11px] font-bold text-secondary hover:underline flex items-center gap-1"
                  >
                    <span>📞 Front Desk</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Booking Details Modal */}
      <AnimatePresence>
        {selectedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-outline-variant/60 p-6 max-w-lg w-full space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-outline-variant/40">
                <div>
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-widest block">
                    Reservation Reference
                  </span>
                  <h3 className="font-display text-xl font-bold text-primary font-mono">
                    {selectedBooking.booking_reference}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="w-8 h-8 rounded-full bg-surface-container-low text-on-surface-variant font-bold hover:bg-surface-container-high flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              {/* Suite Detail Body */}
              <div className="space-y-4 text-xs">
                <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/40 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant font-semibold">Suite Reserved:</span>
                    <span className="font-bold text-primary">
                      {selectedBooking.room?.room_name || "Suite"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant font-semibold">Suite Type:</span>
                    <span className="font-semibold text-primary">
                      {selectedBooking.room?.room_type}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant font-semibold">Check-In:</span>
                    <span className="font-bold text-primary">
                      {selectedBooking.check_in_date} (2:00 PM)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant font-semibold">Check-Out:</span>
                    <span className="font-bold text-primary">
                      {selectedBooking.check_out_date} (12:00 PM)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant font-semibold">Duration:</span>
                    <span className="font-semibold text-primary">
                      {selectedBooking.total_nights} Night(s)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant font-semibold">Guests:</span>
                    <span className="font-semibold text-primary">
                      {selectedBooking.number_of_guests} Guest(s)
                    </span>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="bg-amber-50/60 border border-amber-200 p-4 rounded-xl space-y-2">
                  <span className="text-[10px] font-bold text-amber-900 uppercase tracking-widest block">
                    Financial Summary
                  </span>
                  <div className="flex justify-between text-amber-950">
                    <span>Nightly Rate:</span>
                    <span className="font-mono">
                      {formatNaira(selectedBooking.room_price)} / night
                    </span>
                  </div>
                  <div className="flex justify-between text-amber-950">
                    <span>Total Amount:</span>
                    <span className="font-mono font-bold text-base">
                      {formatNaira(selectedBooking.total_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-amber-950 text-[11px]">
                    <span>Status:</span>
                    <span className="font-bold uppercase">{selectedBooking.booking_status}</span>
                  </div>
                </div>

                {selectedBooking.special_requests && (
                  <div className="space-y-1">
                    <span className="font-bold text-primary block text-[11px]">
                      Special Requests:
                    </span>
                    <p className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/40 italic text-on-surface-variant">
                      "{selectedBooking.special_requests}"
                    </p>
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-outline-variant/40 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2.5 bg-surface-container-high text-primary font-bold text-xs rounded-xl hover:bg-outline-variant/30 transition-colors"
                >
                  🖨️ Print Summary
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="px-6 py-2.5 bg-primary text-white font-bold text-xs rounded-xl hover:bg-primary-container transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
