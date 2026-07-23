import { supabase } from "@/integrations/supabase/client";
import {
  DbBooking,
  BookingStatus,
  BookingWithDetails,
  RoomWithImages,
} from "@/integrations/supabase/types";
import { z } from "zod";

export const BOOKING_STATUSES = ["Pending Payment", "Confirmed", "Cancelled", "Completed"] as const;

export const bookingFormSchema = z
  .object({
    room_id: z.string().min(1, "Room selection is required"),
    check_in_date: z.string().min(1, "Check-in date is required"),
    check_out_date: z.string().min(1, "Check-out date is required"),
    number_of_guests: z.coerce.number().min(1, "At least 1 guest is required"),
    special_requests: z.string().optional().nullable(),
  })
  .refine(
    (data) => {
      if (!data.check_in_date || !data.check_out_date) return true;
      const start = new Date(data.check_in_date);
      const end = new Date(data.check_out_date);
      return end > start;
    },
    {
      message: "Check-out date must be after check-in date",
      path: ["check_out_date"],
    },
  );

export type BookingFormData = z.infer<typeof bookingFormSchema>;

/**
 * Generate a unique booking reference e.g., SKY-8A2F9B
 */
export function generateBookingReference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let ref = "SKY-";
  for (let i = 0; i < 6; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
}

/**
 * Calculate stay metrics
 */
export function calculateBookingTotals(
  pricePerNight: number,
  checkInDate: string,
  checkOutDate: string,
) {
  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);
  const diffTime = Math.max(0, end.getTime() - start.getTime());
  const totalNights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const subtotal = totalNights * pricePerNight;
  const vatAndServiceCharge = Math.round(subtotal * 0.075);
  const totalAmount = subtotal + vatAndServiceCharge;

  return {
    totalNights,
    subtotal,
    vatAndServiceCharge,
    totalAmount,
  };
}

/**
 * Check room availability for date range
 */
export async function checkRoomAvailability(
  roomId: string,
  checkInDate: string,
  checkOutDate: string,
  excludeBookingId?: string,
): Promise<{ isAvailable: boolean; conflictingBookings: DbBooking[] }> {
  if (!roomId || !checkInDate || !checkOutDate) {
    return { isAvailable: true, conflictingBookings: [] };
  }

  try {
    let query = supabase
      .from("bookings")
      .select("*")
      .eq("room_id", roomId)
      .neq("booking_status", "Cancelled")
      .lt("check_in_date", checkOutDate)
      .gt("check_out_date", checkInDate);

    if (excludeBookingId) {
      query = query.neq("id", excludeBookingId);
    }

    const { data, error } = await query;
    if (error) {
      console.warn("Supabase availability check warning:", error.message);
      return { isAvailable: true, conflictingBookings: [] };
    }

    const conflicts = (data as DbBooking[]) || [];
    return {
      isAvailable: conflicts.length === 0,
      conflictingBookings: conflicts,
    };
  } catch (err) {
    console.error("Failed to check availability:", err);
    return { isAvailable: true, conflictingBookings: [] };
  }
}

/**
 * Create a new booking
 */
export async function createBooking(
  guestId: string,
  formData: BookingFormData,
  room: RoomWithImages,
): Promise<BookingWithDetails> {
  // Validate dates
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const checkIn = new Date(formData.check_in_date);
  const checkOut = new Date(formData.check_out_date);

  if (checkIn < today) {
    throw new Error("Check-in date cannot be in the past");
  }

  if (checkOut <= checkIn) {
    throw new Error("Check-out date must be at least one day after check-in");
  }

  // Validate guest capacity
  if (formData.number_of_guests > room.capacity) {
    throw new Error(`This room accommodates a maximum of ${room.capacity} guests.`);
  }

  // Verify availability
  const { isAvailable } = await checkRoomAvailability(
    room.id,
    formData.check_in_date,
    formData.check_out_date,
  );

  if (!isAvailable) {
    throw new Error(
      "This room is already reserved for the selected dates. Please choose different dates or select another room.",
    );
  }

  // Calculate totals
  const pricePerNight = Number(room.price_per_night);
  const { totalNights, totalAmount } = calculateBookingTotals(
    pricePerNight,
    formData.check_in_date,
    formData.check_out_date,
  );

  const reference = generateBookingReference();

  const newBookingPayload = {
    booking_reference: reference,
    guest_id: guestId,
    room_id: room.id,
    check_in_date: formData.check_in_date,
    check_out_date: formData.check_out_date,
    number_of_guests: formData.number_of_guests,
    total_nights: totalNights,
    room_price: pricePerNight,
    total_amount: totalAmount,
    booking_status: "Pending Payment" as const,
    special_requests: formData.special_requests || null,
  };

  const { data, error } = await supabase
    .from("bookings")
    .insert(newBookingPayload)
    .select("*, room:rooms(*, room_images(*)), guest:profiles(*)")
    .single();

  if (error) {
    console.error("Error inserting booking:", error);
    throw new Error(error.message || "Failed to create booking reservation");
  }

  return data as unknown as BookingWithDetails;
}

/**
 * Fetch bookings for a specific guest
 */
export async function getGuestBookings(guestId: string): Promise<BookingWithDetails[]> {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .select("*, room:rooms(*, room_images(*)), guest:profiles(*)")
      .eq("guest_id", guestId)
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Error fetching guest bookings:", error.message);
      return [];
    }

    return (data as unknown as BookingWithDetails[]) || [];
  } catch (err) {
    console.error("Failed to get guest bookings:", err);
    return [];
  }
}

/**
 * Fetch a single booking by ID or Reference
 */
export async function getBookingByIdOrRef(identifier: string): Promise<BookingWithDetails | null> {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .select("*, room:rooms(*, room_images(*)), guest:profiles(*)")
      .or(`id.eq.${identifier},booking_reference.eq.${identifier}`)
      .single();

    if (error) {
      console.warn("Booking fetch warning:", error.message);
      return null;
    }

    return (data as unknown as BookingWithDetails) || null;
  } catch (err) {
    console.error("Failed to get booking by ID or Ref:", err);
    return null;
  }
}

/**
 * Fetch all bookings (for Receptionist & Super Admin)
 */
export async function getAllBookings(options?: {
  status?: string;
  searchQuery?: string;
}): Promise<BookingWithDetails[]> {
  try {
    let query = supabase
      .from("bookings")
      .select("*, room:rooms(*, room_images(*)), guest:profiles(*)")
      .order("created_at", { ascending: false });

    if (options?.status && options.status !== "All") {
      query = query.eq("booking_status", options.status as BookingStatus);
    }

    const { data, error } = await query;

    if (error) {
      console.warn("Failed to fetch all bookings:", error.message);
      return [];
    }

    let results = (data as unknown as BookingWithDetails[]) || [];

    if (options?.searchQuery && options.searchQuery.trim() !== "") {
      const q = options.searchQuery.toLowerCase().trim();
      results = results.filter(
        (b) =>
          b.booking_reference.toLowerCase().includes(q) ||
          (b.room?.room_name && b.room.room_name.toLowerCase().includes(q)) ||
          (b.guest?.full_name && b.guest.full_name.toLowerCase().includes(q)) ||
          (b.guest?.email && b.guest.email.toLowerCase().includes(q)),
      );
    }

    return results;
  } catch (err) {
    console.error("Failed to get all bookings:", err);
    return [];
  }
}

/**
 * Update booking status
 */
export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus,
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("bookings")
      .update({
        booking_status: status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", bookingId);

    if (error) {
      console.error("Error updating booking status:", error);
      throw error;
    }

    return true;
  } catch (err) {
    console.error("Failed to update booking status:", err);
    throw err;
  }
}

/**
 * Delete booking (Super Admin only)
 */
export async function deleteBooking(bookingId: string): Promise<boolean> {
  try {
    const { error } = await supabase.from("bookings").delete().eq("id", bookingId);

    if (error) {
      console.error("Error deleting booking:", error);
      throw error;
    }

    return true;
  } catch (err) {
    console.error("Failed to delete booking:", err);
    throw err;
  }
}
