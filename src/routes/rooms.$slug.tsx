import { useState, useEffect } from "react";
import { createFileRoute, Link, useNavigate, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon } from "@/components/site/Icon";
import { formatNaira } from "@/data/rooms";
import { getRoomBySlugOrId, getRoomsFromSupabase } from "@/services/roomService";
import { RoomWithImages } from "@/integrations/supabase/types";

export const Route = createFileRoute("/rooms/$slug")({
  loader: async ({ params }) => {
    const room = await getRoomBySlugOrId(params.slug);
    if (!room) throw notFound();

    const allRooms = await getRoomsFromSupabase();
    const similar = allRooms
      .filter((r) => r.id !== room.id && r.room_type === room.room_type)
      .slice(0, 3);

    // If no exact type match, pick any other 3 rooms
    const similarRooms =
      similar.length > 0 ? similar : allRooms.filter((r) => r.id !== room.id).slice(0, 3);

    return { room, similarRooms };
  },
  head: ({ loaderData }) => {
    if (!loaderData || !loaderData.room) {
      return {
        meta: [
          { title: "Suite Not Found | Skyline Suites" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { room } = loaderData;
    const heroImage =
      room.room_images && room.room_images.length > 0 ? room.room_images[0].image_url : "";

    return {
      meta: [
        { title: `${room.room_name} | Skyline Suites Lagos` },
        { name: "description", content: room.description || "" },
        { property: "og:title", content: `${room.room_name} | Skyline Suites Lagos` },
        { property: "og:description", content: room.description || "" },
        { property: "og:image", content: heroImage },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteNav transparent={false} />
      <div className="flex-1 pt-40 pb-32 text-center px-margin-mobile max-w-md mx-auto space-y-4">
        <h1 className="font-display text-4xl text-primary font-semibold">Suite Not Found</h1>
        <p className="text-xs text-on-surface-variant">
          The accommodation you are looking for may have been updated or removed from our inventory.
        </p>
        <Link
          to="/rooms"
          className="inline-block px-6 py-2.5 bg-primary text-white rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors"
        >
          Explore All Available Suites
        </Link>
      </div>
      <SiteFooter />
    </div>
  ),
  component: RoomDetailPage,
});

function RoomDetailPage() {
  const { room, similarRooms } = Route.useLoaderData();
  const navigate = useNavigate();

  const gallery =
    room.room_images && room.room_images.length > 0
      ? room.room_images.map((img) => img.image_url)
      : [
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
        ];

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Reservation form UI state
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [guestsCount, setGuestsCount] = useState("2");

  const handleBookNow = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      to: "/book",
      search: {
        roomId: room.id,
        checkIn: checkInDate || undefined,
        checkOut: checkOutDate || undefined,
        guests: Number(guestsCount) || 2,
      },
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteNav transparent={false} />

      {/* Breadcrumb Back Link */}
      <div className="pt-28 max-w-[1200px] w-full mx-auto px-margin-mobile md:px-margin-desktop">
        <Link
          to="/rooms"
          className="text-xs font-semibold text-secondary hover:underline inline-flex items-center gap-1.5 uppercase tracking-wider"
        >
          <Icon name="arrow_back" size={16} /> All Suites & Accommodations
        </Link>
      </div>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-margin-mobile md:px-margin-desktop py-8 space-y-12">
        {/* Gallery Section */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6">
          <motion.div
            key={activeImageIndex}
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="aspect-[16/10] rounded-2xl overflow-hidden shadow-xl bg-surface-container relative border border-outline-variant/60"
          >
            <img
              src={gallery[activeImageIndex]}
              alt={room.room_name}
              className="w-full h-full object-cover"
            />
            {room.featured && (
              <div className="absolute top-4 left-4 bg-amber-500 text-white text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow">
                Featured Executive Suite
              </div>
            )}
          </motion.div>

          {/* Gallery Thumbnails */}
          <div className="flex lg:flex-col gap-3 overflow-x-auto no-scrollbar py-1">
            {gallery.map((src, i) => (
              <button
                key={i}
                onClick={() => setActiveImageIndex(i)}
                className={`shrink-0 w-24 h-24 lg:w-28 lg:h-28 rounded-xl overflow-hidden border-2 transition-all ${
                  activeImageIndex === i
                    ? "border-secondary ring-2 ring-secondary/30 scale-105"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Content & Booking Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-12">
          {/* Main Info */}
          <div className="space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-secondary/10 text-secondary text-xs font-bold uppercase tracking-widest rounded-full">
                  {room.room_type}
                </span>
                <span className="text-xs font-mono text-on-surface-variant">
                  Suite #{room.room_number}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${
                    room.status === "Available"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : room.status === "Occupied"
                        ? "bg-amber-50 text-amber-800 border border-amber-200"
                        : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}
                >
                  {room.status}
                </span>
              </div>

              <h1 className="font-display text-4xl md:text-5xl font-semibold text-primary leading-tight">
                {room.room_name}
              </h1>
            </div>

            {/* Description */}
            <div className="prose text-on-surface-variant text-sm md:text-base leading-relaxed">
              <p>{room.description}</p>
            </div>

            {/* Key Specs Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-surface-container-low border border-outline-variant/60 rounded-xl p-4 text-center space-y-1">
                <span className="text-2xl">🛏️</span>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Bed Setup
                </p>
                <p className="text-xs font-bold text-primary">{room.bed_type}</p>
              </div>

              <div className="bg-surface-container-low border border-outline-variant/60 rounded-xl p-4 text-center space-y-1">
                <span className="text-2xl">👥</span>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Max Capacity
                </p>
                <p className="text-xs font-bold text-primary">{room.capacity} Guests</p>
              </div>

              <div className="bg-surface-container-low border border-outline-variant/60 rounded-xl p-4 text-center space-y-1">
                <span className="text-2xl">📐</span>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Floor Size
                </p>
                <p className="text-xs font-bold text-primary">{room.size}</p>
              </div>

              <div className="bg-surface-container-low border border-outline-variant/60 rounded-xl p-4 text-center space-y-1">
                <span className="text-2xl">🛁</span>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Bathrooms
                </p>
                <p className="text-xs font-bold text-primary">{room.bathrooms} Marble Bath</p>
              </div>
            </div>

            {/* Amenities Section */}
            <div className="space-y-4 pt-4 border-t border-outline-variant/40">
              <h2 className="font-display text-2xl font-semibold text-primary">
                Inclusive Luxury Amenities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(room.amenities || []).map((amenity, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 bg-white border border-outline-variant/60 rounded-xl shadow-2xs"
                  >
                    <div className="w-8 h-8 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                      ✓
                    </div>
                    <span className="text-xs font-semibold text-primary">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* House Rules */}
            <div className="space-y-4 pt-4 border-t border-outline-variant/40">
              <h2 className="font-display text-2xl font-semibold text-primary">
                Suite Policies & House Rules
              </h2>
              <div className="bg-surface-container-low border border-outline-variant/60 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-on-surface-variant">
                <div className="space-y-1">
                  <span className="font-semibold text-primary block">🕒 Check-in / Check-out</span>
                  <p>
                    Check-in: 3:00 PM • Check-out: 12:00 PM (Express late checkout available for
                    Gold guests).
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-semibold text-primary block">🚭 Smoking Policy</span>
                  <p>
                    Strict non-smoking policy inside rooms. Designated oceanfront smoking balconies
                    available.
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-semibold text-primary block">🐾 Pet Policy</span>
                  <p>
                    Pets are welcome in designated ground-floor garden villas with prior
                    registration.
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-semibold text-primary block">🌙 Quiet Hours</span>
                  <p>10:00 PM – 7:00 AM to preserve total tranquility for all penthouse guests.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Sidebar (UI Only - Phase 4 Ready) */}
          <aside>
            <div className="sticky top-28 bg-white border border-outline-variant/60 rounded-2xl shadow-xl p-6 md:p-8 space-y-6">
              <div className="flex items-baseline justify-between border-b border-outline-variant/40 pb-4">
                <div>
                  <span className="font-display text-3xl font-semibold text-primary">
                    {formatNaira(Number(room.price_per_night))}
                  </span>
                  <span className="text-xs text-on-surface-variant"> / night</span>
                </div>
                <span className="text-xs text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded font-semibold border border-emerald-200">
                  {room.status}
                </span>
              </div>

              <form onSubmit={handleBookNow} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-primary uppercase tracking-wider mb-1">
                      Check-In Date
                    </label>
                    <input
                      type="date"
                      required
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-secondary"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-primary uppercase tracking-wider mb-1">
                      Check-Out Date
                    </label>
                    <input
                      type="date"
                      required
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-secondary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-primary uppercase tracking-wider mb-1">
                    Guests Count
                  </label>
                  <select
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(e.target.value)}
                    className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-secondary"
                  >
                    <option value="1">1 Adult Guest</option>
                    <option value="2">2 Adult Guests</option>
                    <option value="3">3 Guests (Family)</option>
                    <option value="4">4 Guests (Family Suite)</option>
                  </select>
                </div>

                <div className="pt-2 border-t border-outline-variant/30 space-y-2 text-xs text-on-surface-variant">
                  <div className="flex justify-between">
                    <span>Nightly Rate</span>
                    <span className="font-medium text-primary">
                      {formatNaira(Number(room.price_per_night))}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>VAT & Service Charge (7.5%)</span>
                    <span className="font-medium text-primary">
                      {formatNaira(Math.round(Number(room.price_per_night) * 0.075))}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-primary pt-2 border-t border-outline-variant/30 text-sm">
                    <span>Estimated Total</span>
                    <span className="text-secondary">
                      {formatNaira(Math.round(Number(room.price_per_night) * 1.075))}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={room.status === "Maintenance"}
                  className="w-full py-3.5 bg-primary text-white rounded-lg text-xs font-semibold uppercase tracking-widest hover:bg-primary-container transition-colors shadow-md disabled:opacity-50"
                >
                  {room.status === "Available"
                    ? "Book Now"
                    : room.status === "Occupied"
                      ? "Reserve Upcoming Dates"
                      : "Currently Under Maintenance"}
                </button>
              </form>

              <p className="text-[11px] text-on-surface-variant text-center">
                🔒 Free cancellation up to 48 hours prior to check-in. Instant confirmation.
              </p>
            </div>
          </aside>
        </div>

        {/* Similar Rooms Section */}
        {similarRooms.length > 0 && (
          <div className="pt-12 border-t border-outline-variant/40 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-secondary uppercase tracking-widest">
                  Explore Alternatives
                </span>
                <h2 className="font-display text-3xl font-semibold text-primary">
                  Similar Suites You May Enjoy
                </h2>
              </div>
              <Link
                to="/rooms"
                className="text-xs font-semibold text-secondary hover:underline uppercase tracking-wider"
              >
                View All Suites →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {similarRooms.map((sRoom) => {
                const img =
                  sRoom.room_images && sRoom.room_images.length > 0
                    ? sRoom.room_images[0].image_url
                    : "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80";

                return (
                  <Link
                    key={sRoom.id}
                    to="/rooms/$slug"
                    params={{ slug: sRoom.slug || sRoom.id }}
                    className="group bg-white rounded-xl border border-outline-variant/60 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between p-4 space-y-4"
                  >
                    <div className="aspect-[16/10] rounded-lg overflow-hidden relative">
                      <img
                        src={img}
                        alt={sRoom.room_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm text-primary text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                        {sRoom.room_type}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-semibold text-primary group-hover:text-secondary transition-colors">
                        {sRoom.room_name}
                      </h3>
                      <p className="text-xs text-on-surface-variant line-clamp-1 mt-0.5">
                        {sRoom.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-outline-variant/40 text-xs">
                      <span className="font-semibold text-primary">
                        {formatNaira(Number(sRoom.price_per_night))} / night
                      </span>
                      <span className="text-secondary font-semibold group-hover:translate-x-1 transition-transform">
                        Details →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
