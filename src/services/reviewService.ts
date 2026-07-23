import { supabase } from "@/integrations/supabase/client";

export interface GuestReview {
  id: string;
  guest_id: string;
  booking_id: string;
  room_name: string;
  rating: number;
  title: string;
  comment: string;
  created_at: string;
  updated_at: string;
}

const STORAGE_KEY = "skyline_guest_reviews";

function getLocalReviews(): GuestReview[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalReviews(reviews: GuestReview[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch (err) {
    console.error("Failed to save local reviews:", err);
  }
}

/**
 * Fetch all reviews across the hotel for analytics & management
 */
export async function getAllReviews(): Promise<GuestReview[]> {
  try {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && Array.isArray(data)) {
      return data as GuestReview[];
    }
  } catch (err) {
    console.warn("Supabase all reviews query warning:", err);
  }

  // Fallback to local storage
  const local = getLocalReviews();
  if (local.length > 0) return local;

  // Initial sample reviews if empty for rich analytics demo
  return [
    {
      id: "rev-sample-1",
      guest_id: "guest-1",
      booking_id: "SKY-8821",
      room_name: "Presidential Oceanfront Suite",
      rating: 5,
      title: "Unmatched Luxury & Impeccable Concierge Service",
      comment:
        "The stay at Skyline Suites was beyond expectation. The ocean view from the terrace and private Jacuzzi made our weekend memorable.",
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: "rev-sample-2",
      guest_id: "guest-2",
      booking_id: "SKY-7412",
      room_name: "Executive Deluxe Suite",
      rating: 5,
      title: "Top Tier Business Stay in Victoria Island",
      comment:
        "Ultra fast Wi-Fi, serene business room amenities, and swift room service. Front desk staff were extremely welcoming.",
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      updated_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: "rev-sample-3",
      guest_id: "guest-3",
      booking_id: "SKY-6610",
      room_name: "Standard Luxury Room",
      rating: 4,
      title: "Great Comfort & Ambiance",
      comment: "Very comfortable bedding and delicious breakfast spread at the restaurant.",
      created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
      updated_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    },
  ];
}

/**
 * Fetch reviews submitted by a specific guest
 */
export async function getGuestReviews(guestId: string): Promise<GuestReview[]> {
  try {
    // Attempt Supabase fetch
    const { data, error } = await supabase.from("reviews").select("*").eq("guest_id", guestId);

    if (!error && data && Array.isArray(data)) {
      return data as GuestReview[];
    }
  } catch (err) {
    console.warn("Supabase reviews table fetch skipped:", err);
  }

  // Fallback to local storage for seamless persistence
  const all = getLocalReviews();
  return all.filter((r) => r.guest_id === guestId);
}

/**
 * Submit or update a guest review for a completed booking
 */
export async function submitGuestReview(review: {
  id?: string;
  guest_id: string;
  booking_id: string;
  room_name: string;
  rating: number;
  title: string;
  comment: string;
}): Promise<GuestReview> {
  const now = new Date().toISOString();
  const existingId = review.id || `rev-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  const newReview: GuestReview = {
    id: existingId,
    guest_id: review.guest_id,
    booking_id: review.booking_id,
    room_name: review.room_name,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    created_at: now,
    updated_at: now,
  };

  try {
    const { data, error } = await supabase.from("reviews").upsert(newReview).select().single();

    if (!error && data) {
      return data as GuestReview;
    }
  } catch (err) {
    console.warn("Supabase review insert warning:", err);
  }

  // Local storage persistence
  const all = getLocalReviews();
  const index = all.findIndex((r) => r.id === existingId || r.booking_id === review.booking_id);
  if (index >= 0) {
    all[index] = { ...all[index], ...newReview, updated_at: now };
  } else {
    all.unshift(newReview);
  }
  saveLocalReviews(all);

  return newReview;
}

/**
 * Delete a review
 */
export async function deleteGuestReview(reviewId: string): Promise<boolean> {
  try {
    await supabase.from("reviews").delete().eq("id", reviewId);
  } catch (err) {
    console.warn("Supabase review delete warning:", err);
  }

  const all = getLocalReviews();
  const filtered = all.filter((r) => r.id !== reviewId);
  saveLocalReviews(filtered);
  return true;
}
