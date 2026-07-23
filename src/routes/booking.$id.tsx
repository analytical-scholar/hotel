import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon } from "@/components/site/Icon";
import { formatNaira } from "@/data/rooms";
import { getBookingByIdOrRef } from "@/services/bookingService";

export const Route = createFileRoute("/booking/$id")({
  loader: async ({ params }) => {
    const booking = await getBookingByIdOrRef(params.id);
    if (!booking) throw notFound();
    return { booking };
  },
  head: ({ loaderData }) => {
    if (!loaderData || !loaderData.booking) {
      return {
        meta: [
          { title: "Booking Confirmation | Skyline Suites" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    return {
      meta: [
        { title: `Booking #${loaderData.booking.booking_reference} | Skyline Suites Lagos` },
        {
          name: "description",
          content: "Reservation confirmation details for Skyline Suites Lagos.",
        },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteNav transparent={false} />
      <div className="flex-1 pt-40 pb-32 text-center px-margin-mobile max-w-md mx-auto space-y-4">
        <h1 className="font-display text-4xl text-primary font-semibold">Booking Not Found</h1>
        <p className="text-xs text-on-surface-variant">
          We couldn't locate a reservation with the reference code provided.
        </p>
        <Link
          to="/rooms"
          className="inline-block px-6 py-2.5 bg-primary text-white rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors"
        >
          Browse Accommodations
        </Link>
      </div>
      <SiteFooter />
    </div>
  ),
  component: BookingConfirmationPage,
});

function BookingConfirmationPage() {
  const { booking } = Route.useLoaderData();

  const room = booking.room;
  const roomImage =
    room?.room_images && room.room_images.length > 0
      ? room.room_images[0].image_url
      : "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80";

  const handlePaymentClick = () => {
    toast.info("Phase 5 Payment Gateway Placeholder", {
      description: `Payment processing for booking ${booking.booking_reference} will be integrated in Phase 5 using Paystack & Direct Bank Transfer.`,
      duration: 6000,
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteNav transparent={false} />

      {/* Hero Header */}
      <div className="pt-32 pb-12 bg-surface-container-low border-b border-outline-variant/30">
        <div className="max-w-[1000px] mx-auto px-margin-mobile md:px-margin-desktop text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            Reservation Created • {booking.booking_status}
          </div>

          <h1 className="font-display text-3xl md:text-5xl font-semibold text-primary">
            Booking Confirmation
          </h1>

          <p className="text-xs md:text-sm text-on-surface-variant max-w-xl mx-auto">
            Your reservation request has been registered in the Skyline Suites management portal.
            Review your itinerary summary below.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-[1000px] w-full mx-auto px-margin-mobile md:px-margin-desktop py-12 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-outline-variant/60 p-6 md:p-10 shadow-lg space-y-8"
        >
          {/* Top Bar: Reference & Status */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant/40">
            <div>
              <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                Booking Reference Code
              </span>
              <span className="font-mono text-3xl font-bold text-secondary tracking-wider">
                {booking.booking_reference}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                Reservation Status
              </span>
              <span
                className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mt-1 ${
                  booking.booking_status === "Pending Payment"
                    ? "bg-amber-100 text-amber-900 border border-amber-300"
                    : booking.booking_status === "Confirmed"
                      ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                      : booking.booking_status === "Completed"
                        ? "bg-blue-100 text-blue-900 border border-blue-300"
                        : "bg-rose-100 text-rose-900 border border-rose-300"
                }`}
              >
                {booking.booking_status}
              </span>
            </div>
          </div>

          {/* Grid Layout: Room & Stay */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Room Card */}
            <div className="space-y-4 bg-surface-container-low border border-outline-variant/40 p-5 rounded-xl">
              <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block">
                Reserved Accommodation
              </span>

              <div className="aspect-[16/10] rounded-lg overflow-hidden relative">
                <img
                  src={roomImage}
                  alt={room?.room_name || "Suite"}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h3 className="font-display text-xl font-semibold text-primary">
                  {room?.room_name || "Luxury Suite"}
                </h3>
                <p className="text-xs text-on-surface-variant">
                  {room?.room_type} • Suite #{room?.room_number}
                </p>
              </div>

              <div className="text-xs space-y-1 text-on-surface-variant pt-2 border-t border-outline-variant/30">
                <p>🛏️ {room?.bed_type || "1 King Bed"}</p>
                <p>👥 Capacity: {room?.capacity || 2} Guests</p>
                <p>📐 Size: {room?.size || "45 m²"}</p>
              </div>
            </div>

            {/* Stay Itinerary */}
            <div className="space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block">
                  Stay Details & Guest
                </span>

                <div className="grid grid-cols-2 gap-4 bg-surface-container-low p-4 rounded-xl border border-outline-variant/40 text-xs">
                  <div>
                    <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                      Check-In Date
                    </span>
                    <span className="font-bold text-primary text-sm">{booking.check_in_date}</span>
                    <span className="text-[10px] text-on-surface-variant block mt-0.5">
                      From 3:00 PM
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider block">
                      Check-Out Date
                    </span>
                    <span className="font-bold text-primary text-sm">{booking.check_out_date}</span>
                    <span className="text-[10px] text-on-surface-variant block mt-0.5">
                      Until 12:00 PM
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-on-surface-variant p-4 bg-surface-container-low rounded-xl border border-outline-variant/40">
                  <div className="flex justify-between">
                    <span>Duration of Stay:</span>
                    <span className="font-semibold text-primary">
                      {booking.total_nights} Night{booking.total_nights > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Occupants:</span>
                    <span className="font-semibold text-primary">
                      {booking.number_of_guests} Guest{booking.number_of_guests > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Registered Guest:</span>
                    <span className="font-semibold text-primary">
                      {booking.guest?.full_name || "Registered Guest"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Contact Email:</span>
                    <span className="font-semibold text-primary">
                      {booking.guest?.email || "N/A"}
                    </span>
                  </div>
                </div>

                {booking.special_requests && (
                  <div className="p-3 bg-amber-50/60 border border-amber-200/60 rounded-xl text-xs space-y-1">
                    <span className="font-semibold text-amber-900 block uppercase tracking-wider text-[10px]">
                      📝 Special Requests
                    </span>
                    <p className="text-amber-900">{booking.special_requests}</p>
                  </div>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="bg-primary text-white p-5 rounded-xl space-y-3">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-teal-200 block">
                  Billing Breakdown
                </span>

                <div className="space-y-1.5 text-xs text-white/80">
                  <div className="flex justify-between">
                    <span>Nightly Rate:</span>
                    <span>{formatNaira(Number(booking.room_price))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Nights ({booking.total_nights}):</span>
                    <span>{formatNaira(Number(booking.room_price) * booking.total_nights)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Lagos State Hotel VAT (7.5%):</span>
                    <span>
                      {formatNaira(
                        Math.round(Number(booking.room_price) * booking.total_nights * 0.075),
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-baseline pt-3 border-t border-white/20 text-base font-bold">
                  <span>Total Amount Due:</span>
                  <span className="text-secondary font-display text-2xl">
                    {formatNaira(Number(booking.total_amount))}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Action */}
          <div className="pt-6 border-t border-outline-variant/40 flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              to="/guest/dashboard"
              className="text-xs font-semibold text-secondary hover:underline flex items-center gap-1 uppercase tracking-wider"
            >
              <Icon name="arrow_back" size={16} /> View My Reservations
            </Link>

            {booking.booking_status === "Pending Payment" ? (
              <Link
                to="/payment/$bookingId"
                params={{ bookingId: booking.id }}
                className="w-full sm:w-auto px-8 py-4 bg-secondary text-primary font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-secondary-container transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <span>💳 Proceed to Payment Checkout</span>
                <Icon name="arrow_forward" size={16} />
              </Link>
            ) : (
              <Link
                to="/payment/$bookingId"
                params={{ bookingId: booking.id }}
                className="w-full sm:w-auto px-8 py-4 bg-emerald-800 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-emerald-900 transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <span>🧾 View Payment & Receipt Details</span>
                <Icon name="arrow_forward" size={16} />
              </Link>
            )}
          </div>
        </motion.div>
      </main>

      <SiteFooter />
    </div>
  );
}
