import { supabase } from "@/integrations/supabase/client";
import {
  DbPayment,
  PaymentStatus,
  PaymentWithDetails,
  BookingWithDetails,
} from "@/integrations/supabase/types";
import { checkRoomAvailability, updateBookingStatus } from "./bookingService";

export const BANK_DETAILS = {
  accountName: "Skyline Luxury Suites Ltd",
  bankName: "Guaranty Trust Bank (GTBank)",
  accountNumber: "0123456789",
  swiftCode: "GTBIGLA",
  sortCode: "058152010",
};

/**
 * Generate a unique payment reference e.g., PAY-8A2F9B12
 */
export function generatePaymentReference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let ref = "PAY-";
  for (let i = 0; i < 8; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
}

/**
 * Upload payment receipt proof to Supabase Storage
 */
export async function uploadPaymentProof(file: File): Promise<string> {
  const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const fileName = `receipts/${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

  // Try uploading to 'room-images' or fallback bucket
  const bucketName = "room-images";

  const { error: uploadError } = await supabase.storage
    .from(bucketName)
    .upload(fileName, file, { cacheControl: "3600", upsert: true });

  if (uploadError) {
    console.warn("Primary storage upload warning:", uploadError.message);
    // Fallback if needed or rethrow
    throw new Error(uploadError.message || "Failed to upload receipt proof image");
  }

  const { data } = supabase.storage.from(bucketName).getPublicUrl(fileName);
  return data.publicUrl;
}

/**
 * Create or initialize a payment record
 */
export async function initializePayment(payload: {
  bookingId: string;
  guestId: string;
  amount: number;
  paymentMethod: "Paystack" | "Bank Transfer";
  proofUrl?: string | null;
  transactionReference?: string | null;
}): Promise<DbPayment> {
  // 1. Check if booking already has a Successful payment
  const { data: existingSuccess } = await supabase
    .from("payments")
    .select("*")
    .eq("booking_id", payload.bookingId)
    .eq("payment_status", "Successful")
    .maybeSingle();

  if (existingSuccess) {
    throw new Error("This reservation has already been paid for and confirmed.");
  }

  // 2. Fetch booking details to verify availability
  const { data: booking, error: bookingErr } = await supabase
    .from("bookings")
    .select("*, room:rooms(*)")
    .eq("id", payload.bookingId)
    .single();

  if (bookingErr || !booking) {
    throw new Error("Booking record not found");
  }

  // Verify room is still available for these dates
  const { isAvailable } = await checkRoomAvailability(
    booking.room_id,
    booking.check_in_date,
    booking.check_out_date,
    booking.id,
  );

  if (!isAvailable) {
    throw new Error("This room is no longer available for the requested dates.");
  }

  const paymentRef = generatePaymentReference();

  const newPayment = {
    booking_id: payload.bookingId,
    guest_id: payload.guestId,
    payment_reference: paymentRef,
    transaction_reference: payload.transactionReference || null,
    payment_method: payload.paymentMethod,
    amount: payload.amount,
    currency: "NGN",
    payment_status: "Pending" as PaymentStatus,
    proof_url: payload.proofUrl || null,
  };

  const { data, error } = await supabase.from("payments").insert(newPayment).select("*").single();

  if (error) {
    console.error("Error creating payment record:", error);
    throw new Error(error.message || "Failed to initialize payment transaction");
  }

  return data as DbPayment;
}

/**
 * Confirm Paystack Payment after successful SDK popup callback
 */
export async function confirmPaystackPayment(
  paymentId: string,
  bookingId: string,
  transactionReference: string,
): Promise<{ payment: DbPayment; bookingConfirmed: boolean }> {
  // 1. Fetch payment and booking
  const { data: payment, error: pErr } = await supabase
    .from("payments")
    .select("*")
    .eq("id", paymentId)
    .single();

  if (pErr || !payment) {
    throw new Error("Payment record not found");
  }

  if (payment.payment_status === "Successful") {
    return { payment: payment as DbPayment, bookingConfirmed: true };
  }

  // 2. Fetch booking
  const { data: booking, error: bErr } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", bookingId)
    .single();

  if (bErr || !booking) {
    throw new Error("Associated booking record not found");
  }

  // 3. Final room availability check
  const { isAvailable } = await checkRoomAvailability(
    booking.room_id,
    booking.check_in_date,
    booking.check_out_date,
    booking.id,
  );

  if (!isAvailable) {
    // Mark payment as Failed due to room conflict
    await supabase
      .from("payments")
      .update({
        payment_status: "Failed",
        notes: "Room became unavailable prior to payment confirmation",
        updated_at: new Date().toISOString(),
      })
      .eq("id", paymentId);

    throw new Error("Room unavailable. Payment cancelled and marked for refund.");
  }

  // 4. Update payment to Successful
  const now = new Date().toISOString();
  const { data: updatedPayment, error: uErr } = await supabase
    .from("payments")
    .update({
      payment_status: "Successful",
      transaction_reference: transactionReference,
      verified_at: now,
      updated_at: now,
    })
    .eq("id", paymentId)
    .select("*")
    .single();

  if (uErr) {
    console.error("Failed to update payment status:", uErr);
    throw new Error("Payment verification database update failed");
  }

  // 5. Update booking status to Confirmed
  await updateBookingStatus(bookingId, "Confirmed");

  return {
    payment: updatedPayment as DbPayment,
    bookingConfirmed: true,
  };
}

/**
 * Update payment status to Cancelled or Failed
 */
export async function markPaymentFailedOrCancelled(
  paymentId: string,
  status: "Failed" | "Cancelled",
  reason?: string,
): Promise<boolean> {
  const { error } = await supabase
    .from("payments")
    .update({
      payment_status: status,
      notes: reason || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", paymentId);

  return !error;
}

/**
 * Review & Approve/Reject Bank Transfer Proof (Receptionist / Super Admin)
 */
export async function reviewBankTransferPayment(
  paymentId: string,
  isApproved: boolean,
  rejectionNotes?: string,
): Promise<boolean> {
  const { data: payment, error: pErr } = await supabase
    .from("payments")
    .select("*, booking:bookings(*)")
    .eq("id", paymentId)
    .single();

  if (pErr || !payment) {
    throw new Error("Payment record not found");
  }

  const now = new Date().toISOString();

  if (isApproved) {
    const booking = payment.booking as unknown as BookingWithDetails;

    // Check availability
    if (booking) {
      const { isAvailable } = await checkRoomAvailability(
        booking.room_id,
        booking.check_in_date,
        booking.check_out_date,
        booking.id,
      );

      if (!isAvailable) {
        throw new Error(
          "Cannot approve: Room is already booked for these dates by another confirmed reservation.",
        );
      }
    }

    // Mark payment successful
    const { error: upErr } = await supabase
      .from("payments")
      .update({
        payment_status: "Successful",
        verified_at: now,
        updated_at: now,
        notes: "Bank transfer verified and approved by staff.",
      })
      .eq("id", paymentId);

    if (upErr) throw upErr;

    // Confirm booking
    if (payment.booking_id) {
      await updateBookingStatus(payment.booking_id, "Confirmed");
    }
  } else {
    // Reject
    const { error: upErr } = await supabase
      .from("payments")
      .update({
        payment_status: "Failed",
        notes: rejectionNotes || "Bank transfer receipt rejected by staff.",
        updated_at: now,
      })
      .eq("id", paymentId);

    if (upErr) throw upErr;
  }

  return true;
}

/**
 * Get payment details by payment ID or payment reference
 */
export async function getPaymentByIdOrRef(identifier: string): Promise<PaymentWithDetails | null> {
  try {
    const { data, error } = await supabase
      .from("payments")
      .select("*, booking:bookings(*, room:rooms(*, room_images(*))), guest:profiles(*)")
      .or(`id.eq.${identifier},payment_reference.eq.${identifier}`)
      .single();

    if (error) {
      console.warn("Payment fetch warning:", error.message);
      return null;
    }

    return (data as unknown as PaymentWithDetails) || null;
  } catch (err) {
    console.error("Failed to get payment by ID/Ref:", err);
    return null;
  }
}

/**
 * Get payment by booking ID
 */
export async function getPaymentByBookingId(bookingId: string): Promise<PaymentWithDetails | null> {
  try {
    const { data, error } = await supabase
      .from("payments")
      .select("*, booking:bookings(*, room:rooms(*, room_images(*))), guest:profiles(*)")
      .eq("booking_id", bookingId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.warn("Payment by booking fetch warning:", error.message);
      return null;
    }

    return (data as unknown as PaymentWithDetails) || null;
  } catch (err) {
    console.error("Failed to get payment by booking ID:", err);
    return null;
  }
}

/**
 * Fetch payments history for a guest
 */
export async function getGuestPayments(guestId: string): Promise<PaymentWithDetails[]> {
  try {
    const { data, error } = await supabase
      .from("payments")
      .select("*, booking:bookings(*, room:rooms(*, room_images(*))), guest:profiles(*)")
      .eq("guest_id", guestId)
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Error fetching guest payments:", error.message);
      return [];
    }

    return (data as unknown as PaymentWithDetails[]) || [];
  } catch (err) {
    console.error("Failed to get guest payments:", err);
    return [];
  }
}

/**
 * Fetch all payments for staff/admin management
 */
export async function getAllPayments(options?: {
  status?: string;
  searchQuery?: string;
}): Promise<PaymentWithDetails[]> {
  try {
    let query = supabase
      .from("payments")
      .select("*, booking:bookings(*, room:rooms(*, room_images(*))), guest:profiles(*)")
      .order("created_at", { ascending: false });

    if (options?.status && options.status !== "All") {
      query = query.eq("payment_status", options.status as PaymentStatus);
    }

    const { data, error } = await query;

    if (error) {
      console.warn("Failed to fetch all payments:", error.message);
      return [];
    }

    let results = (data as unknown as PaymentWithDetails[]) || [];

    if (options?.searchQuery && options.searchQuery.trim() !== "") {
      const q = options.searchQuery.toLowerCase().trim();
      results = results.filter(
        (p) =>
          p.payment_reference.toLowerCase().includes(q) ||
          (p.transaction_reference && p.transaction_reference.toLowerCase().includes(q)) ||
          (p.booking?.booking_reference && p.booking.booking_reference.toLowerCase().includes(q)) ||
          (p.guest?.full_name && p.guest.full_name.toLowerCase().includes(q)) ||
          (p.guest?.email && p.guest.email.toLowerCase().includes(q)),
      );
    }

    return results;
  } catch (err) {
    console.error("Failed to get all payments:", err);
    return [];
  }
}
