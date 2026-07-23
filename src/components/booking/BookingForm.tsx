import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  bookingFormSchema,
  BookingFormData,
  calculateBookingTotals,
  checkRoomAvailability,
  createBooking,
} from "@/services/bookingService";
import { getRoomsFromSupabase } from "@/services/roomService";
import { RoomWithImages } from "@/integrations/supabase/types";
import { formatNaira } from "@/data/rooms";
import { Icon } from "@/components/site/Icon";

interface BookingFormProps {
  initialRoom?: RoomWithImages | null;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
}

export function BookingForm({
  initialRoom,
  initialCheckIn,
  initialCheckOut,
  initialGuests = 2,
}: BookingFormProps) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState<RoomWithImages[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<RoomWithImages | null>(initialRoom || null);
  const [loadingRooms, setLoadingRooms] = useState(!initialRoom);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityStatus, setAvailabilityStatus] = useState<{
    isAvailable: boolean;
    checked: boolean;
    message?: string;
  }>({ isAvailable: true, checked: false });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set default dates if not provided (tomorrow to 3 days after)
  const defaultCheckIn =
    initialCheckIn || new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const defaultCheckOut =
    initialCheckOut || new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      room_id: initialRoom?.id || "",
      check_in_date: defaultCheckIn,
      check_out_date: defaultCheckOut,
      number_of_guests: initialGuests,
      special_requests: "",
    },
  });

  const watchRoomId = watch("room_id");
  const watchCheckIn = watch("check_in_date");
  const watchCheckOut = watch("check_out_date");
  const watchGuests = watch("number_of_guests");

  // Load rooms list if no initial room
  useEffect(() => {
    async function loadRooms() {
      try {
        const fetchedRooms = await getRoomsFromSupabase();
        setRooms(fetchedRooms);
        const firstAvailable =
          fetchedRooms.find((r) => r.status === "Available") || fetchedRooms[0];
        if (firstAvailable) {
          setSelectedRoom((curr) => curr || firstAvailable);
          setValue("room_id", firstAvailable.id);
        }
      } catch (err) {
        console.error("Failed to load rooms for booking form:", err);
      } finally {
        setLoadingRooms(false);
      }
    }

    if (!initialRoom) {
      loadRooms();
    } else {
      setSelectedRoom(initialRoom);
      setValue("room_id", initialRoom.id);
    }
  }, [initialRoom, setValue]);

  // Sync selected room when dropdown changes
  useEffect(() => {
    if (watchRoomId && rooms.length > 0) {
      const matched = rooms.find((r) => r.id === watchRoomId);
      if (matched) {
        setSelectedRoom(matched);
      }
    }
  }, [watchRoomId, rooms]);

  // Real-time availability checker
  useEffect(() => {
    if (!selectedRoom?.id || !watchCheckIn || !watchCheckOut) {
      setAvailabilityStatus({ isAvailable: true, checked: false });
      return;
    }

    const start = new Date(watchCheckIn);
    const end = new Date(watchCheckOut);

    if (end <= start) {
      setAvailabilityStatus({
        isAvailable: false,
        checked: true,
        message: "Check-out date must be after check-in date",
      });
      return;
    }

    let isMounted = true;
    setCheckingAvailability(true);

    const timer = setTimeout(async () => {
      const result = await checkRoomAvailability(selectedRoom.id, watchCheckIn, watchCheckOut);
      if (isMounted) {
        setCheckingAvailability(false);
        setAvailabilityStatus({
          isAvailable: result.isAvailable,
          checked: true,
          message: result.isAvailable
            ? "Suite is available for your requested dates!"
            : "This suite is reserved for part of these dates.",
        });
      }
    }, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [selectedRoom?.id, watchCheckIn, watchCheckOut]);

  // Calculate pricing metrics
  const pricePerNight = selectedRoom ? Number(selectedRoom.price_per_night) : 0;
  const { totalNights, subtotal, vatAndServiceCharge, totalAmount } = calculateBookingTotals(
    pricePerNight,
    watchCheckIn || defaultCheckIn,
    watchCheckOut || defaultCheckOut,
  );

  const onSubmit = async (data: BookingFormData) => {
    if (!user) {
      toast.error("Authentication Required", {
        description: "Please sign in or create an account to submit your reservation.",
        action: {
          label: "Sign In",
          onClick: () =>
            navigate({ to: "/auth", search: { redirect: `/book?roomId=${data.room_id}` } }),
        },
      });
      return;
    }

    if (!selectedRoom) {
      toast.error("Please select a valid suite");
      return;
    }

    if (!availabilityStatus.isAvailable) {
      toast.error("Selected dates are unavailable", {
        description: "Please choose different check-in/check-out dates or select another suite.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const booking = await createBooking(user.id, data, selectedRoom);

      toast.success("Reservation Request Created!", {
        description: `Booking Reference: ${booking.booking_reference}. Proceed to review confirmation.`,
      });

      // Redirect to confirmation screen
      navigate({
        to: "/booking/$id",
        params: { id: booking.id },
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create reservation";
      toast.error("Booking Failed", {
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const roomImage =
    selectedRoom?.room_images && selectedRoom.room_images.length > 0
      ? selectedRoom.room_images[0].image_url
      : "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8">
      {/* Form Area */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6 bg-white p-6 md:p-8 rounded-2xl border border-outline-variant/60 shadow-sm"
      >
        <div className="border-b border-outline-variant/40 pb-4">
          <h2 className="font-display text-2xl font-semibold text-primary">
            Reserve Your Sanctuary
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Provide stay parameters below to secure your luxury accommodation.
          </p>
        </div>

        {/* Room Selection Dropdown (if not pre-locked) */}
        {!initialRoom && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-primary">
              Select Suite / Accommodation <span className="text-rose-500">*</span>
            </label>
            {loadingRooms ? (
              <div className="h-10 bg-surface-container-low animate-pulse rounded-lg" />
            ) : (
              <select
                {...register("room_id")}
                className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary text-primary font-medium"
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.room_name} ({r.room_type}) — {formatNaira(Number(r.price_per_night))}/night
                  </option>
                ))}
              </select>
            )}
            {errors.room_id && (
              <p className="text-xs text-rose-600 font-medium">{errors.room_id.message}</p>
            )}
          </div>
        )}

        {/* Selected Room Banner Preview */}
        {selectedRoom && (
          <div className="flex items-center gap-4 p-3 bg-surface-container-low border border-outline-variant/40 rounded-xl">
            <img
              src={roomImage}
              alt={selectedRoom.room_name}
              className="w-16 h-16 rounded-lg object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">
                {selectedRoom.room_type} • Suite #{selectedRoom.room_number}
              </span>
              <h4 className="font-display text-base font-semibold text-primary truncate">
                {selectedRoom.room_name}
              </h4>
              <p className="text-xs text-on-surface-variant">
                Max {selectedRoom.capacity} Guests • {selectedRoom.bed_type}
              </p>
            </div>
          </div>
        )}

        {/* Dates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Check In */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-primary">
              Check-In Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              min={new Date().toISOString().split("T")[0]}
              {...register("check_in_date")}
              className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-secondary text-primary font-medium"
            />
            {errors.check_in_date && (
              <p className="text-xs text-rose-600 font-medium">{errors.check_in_date.message}</p>
            )}
          </div>

          {/* Check Out */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-primary">
              Check-Out Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              min={watchCheckIn || new Date().toISOString().split("T")[0]}
              {...register("check_out_date")}
              className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-secondary text-primary font-medium"
            />
            {errors.check_out_date && (
              <p className="text-xs text-rose-600 font-medium">{errors.check_out_date.message}</p>
            )}
          </div>
        </div>

        {/* Real-time Availability Badge */}
        <div className="pt-1">
          {checkingAvailability ? (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
              <div className="w-3.5 h-3.5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin shrink-0" />
              Verifying real-time suite availability...
            </div>
          ) : availabilityStatus.checked ? (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 ${
                availabilityStatus.isAvailable
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-rose-50 border-rose-200 text-rose-900"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-base">{availabilityStatus.isAvailable ? "✅" : "⚠️"}</span>
                <span>{availabilityStatus.message}</span>
              </div>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/80 shadow-2xs">
                {availabilityStatus.isAvailable ? "Available" : "Conflict"}
              </span>
            </motion.div>
          ) : null}
        </div>

        {/* Guests Count */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="block text-xs font-semibold uppercase tracking-wider text-primary">
              Number of Guests <span className="text-rose-500">*</span>
            </label>
            {selectedRoom && (
              <span className="text-[11px] text-on-surface-variant font-medium">
                Suite Limit: {selectedRoom.capacity} Guests
              </span>
            )}
          </div>

          <input
            type="number"
            min={1}
            max={selectedRoom?.capacity || 10}
            {...register("number_of_guests")}
            className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-secondary text-primary font-medium"
          />
          {errors.number_of_guests && (
            <p className="text-xs text-rose-600 font-medium">{errors.number_of_guests.message}</p>
          )}
          {watchGuests > (selectedRoom?.capacity || 10) && (
            <p className="text-xs text-rose-600 font-medium">
              Guest count exceeds suite capacity limit of {selectedRoom?.capacity}.
            </p>
          )}
        </div>

        {/* Special Requests */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-primary">
            Special Requests & Preferences{" "}
            <span className="text-on-surface-variant font-normal">(Optional)</span>
          </label>
          <textarea
            rows={3}
            placeholder="e.g. Early check-in preference, airport transfer request, pillow choices, dietary preferences..."
            {...register("special_requests")}
            className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-secondary text-primary"
          />
        </div>

        {/* Auth status notice */}
        {!user && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center justify-between gap-3">
            <span>🔒 Please sign in to finalize your luxury reservation.</span>
            <Link
              to="/auth"
              search={{ redirect: "/book" }}
              className="px-3 py-1 bg-amber-800 text-white font-semibold rounded text-[11px] hover:bg-amber-900 transition-colors shrink-0 uppercase tracking-wider"
            >
              Sign In
            </Link>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={
            isSubmitting ||
            !availabilityStatus.isAvailable ||
            watchGuests > (selectedRoom?.capacity || 10)
          }
          className="w-full py-4 bg-primary text-white font-semibold rounded-xl text-xs uppercase tracking-widest hover:bg-primary-container transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Processing Reservation...</span>
            </>
          ) : (
            <>
              <span>Confirm Reservation Details</span>
              <Icon name="arrow_forward" size={16} />
            </>
          )}
        </button>
      </form>

      {/* Booking Summary Sidebar */}
      <aside className="space-y-6">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 md:p-8 shadow-sm space-y-6 sticky top-28">
          <h3 className="font-display text-xl font-semibold text-primary border-b border-outline-variant/40 pb-3">
            Reservation Summary
          </h3>

          {selectedRoom ? (
            <div className="space-y-4">
              <div className="aspect-[16/10] rounded-xl overflow-hidden relative bg-black/5">
                <img
                  src={roomImage}
                  alt={selectedRoom.room_name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded text-[10px] font-bold text-primary uppercase tracking-wider">
                  {selectedRoom.room_type}
                </span>
              </div>

              <div>
                <h4 className="font-display text-lg font-semibold text-primary">
                  {selectedRoom.room_name}
                </h4>
                <p className="text-xs text-on-surface-variant">
                  Suite #{selectedRoom.room_number} • {selectedRoom.size}
                </p>
              </div>

              <div className="space-y-2 text-xs border-t border-b border-outline-variant/30 py-3 text-on-surface-variant">
                <div className="flex justify-between">
                  <span>Check-In:</span>
                  <span className="font-semibold text-primary">{watchCheckIn || "Not set"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Check-Out:</span>
                  <span className="font-semibold text-primary">{watchCheckOut || "Not set"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span className="font-semibold text-primary">
                    {totalNights} Night{totalNights > 1 ? "s" : ""}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Guests:</span>
                  <span className="font-semibold text-primary">
                    {watchGuests} Adult Guest{watchGuests > 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              {/* Price Calculation Breakdown */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-on-surface-variant">
                  <span>
                    {formatNaira(pricePerNight)} × {totalNights} night{totalNights > 1 ? "s" : ""}
                  </span>
                  <span className="font-semibold text-primary">{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>Lagos State Hotel VAT & Levy (7.5%)</span>
                  <span className="font-semibold text-primary">
                    {formatNaira(vatAndServiceCharge)}
                  </span>
                </div>

                <div className="flex justify-between items-baseline pt-3 border-t border-outline-variant/40 text-sm font-semibold text-primary">
                  <span>Total Due</span>
                  <span className="font-display text-2xl text-secondary">
                    {formatNaira(totalAmount)}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-surface-container-low rounded-xl text-[11px] text-on-surface-variant space-y-1">
                <p className="font-semibold text-primary">✨ Skyline Guarantee</p>
                <p>
                  No immediate payment required today. Status will be marked{" "}
                  <strong>Pending Payment</strong> until Phase 5 checkout.
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-on-surface-variant text-center py-8">
              Select a room to preview cost breakdown and luxury amenities.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
