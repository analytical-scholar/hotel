import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { BookingForm } from "@/components/booking/BookingForm";
import { getRoomBySlugOrId } from "@/services/roomService";
import { RoomWithImages } from "@/integrations/supabase/types";

export const Route = createFileRoute("/book")({
  validateSearch: (search: Record<string, unknown>) => ({
    roomId: (search.roomId as string) || (search.room as string) || undefined,
    checkIn: (search.checkIn as string) || undefined,
    checkOut: (search.checkOut as string) || undefined,
    guests: search.guests ? Number(search.guests) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Reserve Your Suite | Skyline Suites Lagos" },
      {
        name: "description",
        content:
          "Book your stay at Skyline Suites Lekki, Lagos. Select check-in/out dates, specify special requests, and reserve real-time available suites.",
      },
    ],
  }),
  component: BookPage,
});

function BookPage() {
  const { roomId, checkIn, checkOut, guests } = Route.useSearch();
  const [room, setRoom] = useState<RoomWithImages | null>(null);
  const [loading, setLoading] = useState(!!roomId);

  useEffect(() => {
    async function loadRoom() {
      if (!roomId) return;
      setLoading(true);
      try {
        const data = await getRoomBySlugOrId(roomId);
        setRoom(data);
      } catch (err) {
        console.error("Failed to load room for booking route:", err);
      } finally {
        setLoading(false);
      }
    }

    loadRoom();
  }, [roomId]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteNav transparent={false} />

      {/* Hero Header */}
      <div className="pt-32 pb-12 bg-surface-container-low border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-xs font-semibold uppercase tracking-widest">
            ✨ Instant Real-Time Reservation
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-semibold text-primary">
            Complete Your Reservation
          </h1>

          <p className="text-xs md:text-sm text-on-surface-variant max-w-2xl mx-auto">
            Choose your dates and guest details. Real-time availability checks ensure seamless
            luxury booking across our Lekki oceanfront inventory.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-margin-mobile md:px-margin-desktop py-12">
        {loading ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-primary">Loading suite details...</p>
          </div>
        ) : (
          <BookingForm
            initialRoom={room}
            initialCheckIn={checkIn}
            initialCheckOut={checkOut}
            initialGuests={guests || 2}
          />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
