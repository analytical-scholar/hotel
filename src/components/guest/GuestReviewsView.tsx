import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { BookingWithDetails } from "@/integrations/supabase/types";
import {
  GuestReview,
  getGuestReviews,
  submitGuestReview,
  deleteGuestReview,
} from "@/services/reviewService";
import { toast } from "sonner";

interface GuestReviewsViewProps {
  bookings: BookingWithDetails[];
}

export function GuestReviewsView({ bookings }: GuestReviewsViewProps) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<GuestReview[]>([]);
  const [loading, setLoading] = useState(true);

  // Form modal state
  const [selectedBookingForReview, setSelectedBookingForReview] =
    useState<BookingWithDetails | null>(null);
  const [editingReview, setEditingReview] = useState<GuestReview | null>(null);

  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter completed stays
  const completedBookings = bookings.filter((b) => b.booking_status === "Completed");

  const fetchReviews = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getGuestReviews(user.id);
      setReviews(data);
    } catch (err) {
      console.error("Failed to load reviews:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleOpenNewReviewModal = (booking: BookingWithDetails) => {
    // Check if review already exists for this booking
    const existing = reviews.find((r) => r.booking_id === booking.id);
    if (existing) {
      setEditingReview(existing);
      setRating(existing.rating);
      setTitle(existing.title);
      setComment(existing.comment);
    } else {
      setEditingReview(null);
      setRating(5);
      setTitle("");
      setComment("");
    }
    setSelectedBookingForReview(booking);
  };

  const handleOpenEditReviewModal = (review: GuestReview) => {
    const booking = completedBookings.find((b) => b.id === review.booking_id) || null;
    setSelectedBookingForReview(booking);
    setEditingReview(review);
    setRating(review.rating);
    setTitle(review.title);
    setComment(review.comment);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || (!selectedBookingForReview && !editingReview)) return;

    if (!title.trim() || !comment.trim()) {
      toast.error("Please fill in both title and review comment");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitGuestReview({
        id: editingReview?.id,
        guest_id: user.id,
        booking_id: editingReview?.booking_id || selectedBookingForReview!.id,
        room_name: editingReview?.room_name || selectedBookingForReview?.room?.room_name || "Suite",
        rating,
        title,
        comment,
      });

      toast.success(editingReview ? "Review Updated!" : "Review Submitted Successfully!");
      setSelectedBookingForReview(null);
      setEditingReview(null);
      fetchReviews();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Review submission failed";
      toast.error("Failed to save review", { description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return;

    try {
      await deleteGuestReview(reviewId);
      toast.success("Review Deleted");
      fetchReviews();
    } catch (err) {
      toast.error("Failed to delete review");
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-outline-variant/40 pb-4">
        <h2 className="font-display text-2xl font-bold text-primary">
          Guest Reflections & Reviews
        </h2>
        <p className="text-xs text-on-surface-variant mt-0.5">
          Share feedback on your completed stays at Skyline Suites Lagos.
        </p>
      </div>

      {/* Completed Stays Review Prompt Banner */}
      <div className="bg-surface-container-low border border-outline-variant/60 rounded-2xl p-5 space-y-3">
        <h3 className="font-display text-sm font-bold text-primary uppercase tracking-wider">
          Completed Stays Eligible for Review ({completedBookings.length})
        </h3>

        {completedBookings.length === 0 ? (
          <p className="text-xs text-on-surface-variant italic">
            You do not have any completed stays yet. Reviews can only be submitted after check-out
            completion.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {completedBookings.map((b) => {
              const existingRev = reviews.find((r) => r.booking_id === b.id);

              return (
                <div
                  key={b.id}
                  className="bg-white border border-outline-variant/60 p-4 rounded-xl flex flex-col justify-between space-y-2 shadow-2xs"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold text-secondary">
                      {b.booking_reference}
                    </span>
                    <h4 className="font-display text-sm font-bold text-primary">
                      {b.room?.room_name || "Suite"}
                    </h4>
                    <p className="text-[11px] text-on-surface-variant">
                      Stayed: {b.check_in_date} → {b.check_out_date}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenNewReviewModal(b)}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-colors ${
                      existingRev
                        ? "bg-secondary/10 text-secondary hover:bg-secondary/20"
                        : "bg-primary text-white hover:bg-primary-container"
                    }`}
                  >
                    {existingRev ? "⭐ Edit Your Review" : "+ Write Review"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Published Reviews List */}
      <div className="space-y-4">
        <h3 className="font-display text-lg font-bold text-primary">Your Submitted Reviews</h3>

        {loading ? (
          <div className="py-8 text-center text-xs text-on-surface-variant">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="py-8 text-center text-xs text-on-surface-variant bg-white border border-outline-variant/40 rounded-xl">
            You have not posted any reviews yet.
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1 text-amber-500 mb-1">
                      {[...Array(5)].map((_, idx) => (
                        <span key={idx} className="text-sm">
                          {idx < r.rating ? "★" : "☆"}
                        </span>
                      ))}
                    </div>
                    <h4 className="font-display text-base font-bold text-primary">{r.title}</h4>
                    <span className="text-[11px] font-semibold text-secondary block">
                      Suite: {r.room_name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEditReviewModal(r)}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
                      className="text-xs font-bold text-rose-700 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <p className="text-xs text-on-surface-variant leading-relaxed">"{r.comment}"</p>

                <p className="text-[10px] text-on-surface-variant/80 font-mono">
                  Posted on: {new Date(r.created_at).toLocaleDateString("en-NG")}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Form Modal */}
      {(selectedBookingForReview || editingReview) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-outline-variant/60 p-6 max-w-md w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/40">
              <h3 className="font-display text-lg font-bold text-primary">
                {editingReview ? "Edit Stay Review" : "Submit Stay Review"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setSelectedBookingForReview(null);
                  setEditingReview(null);
                }}
                className="w-8 h-8 rounded-full bg-surface-container-low text-on-surface-variant font-bold hover:bg-surface-container-high flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-primary block">Star Rating</label>
                <div className="flex items-center gap-2 text-2xl text-amber-500 cursor-pointer">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-none hover:scale-110 transition-transform"
                    >
                      {star <= rating ? "★" : "☆"}
                    </button>
                  ))}
                  <span className="text-xs font-bold text-primary ml-2">{rating} / 5 Stars</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-primary block">Review Headline / Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Unforgettable ocean view and world-class service"
                  required
                  className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-primary block">Detailed Feedback</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Describe your stay, room cleanliness, dining, and concierge service..."
                  rows={4}
                  required
                  className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
                />
              </div>

              <div className="pt-3 border-t border-outline-variant/40 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBookingForReview(null);
                    setEditingReview(null);
                  }}
                  className="px-4 py-2 bg-surface-container-high text-primary font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-primary text-white font-bold rounded-xl hover:bg-primary-container transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Publish Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
