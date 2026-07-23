import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon } from "@/components/site/Icon";
import { formatNaira } from "@/data/rooms";
import { getRoomsFromSupabase, ROOM_TYPES } from "@/services/roomService";
import { RoomWithImages } from "@/integrations/supabase/types";

export const Route = createFileRoute("/rooms")({
  head: () => ({
    meta: [
      { title: "Suites & Rooms Collection | Skyline Suites Lagos" },
      {
        name: "description",
        content:
          "Explore Skyline Suites' collection of luxury rooms and suites in Lekki, Lagos — from the Presidential Sky Suite to our elegant Ocean View Deluxe.",
      },
      { property: "og:title", content: "Suites & Rooms | Skyline Suites Lagos" },
      {
        property: "og:description",
        content: "Explore our collection of luxury rooms and suites overlooking the Atlantic.",
      },
    ],
  }),
  component: RoomsPage,
});

function RoomsPage() {
  const [rooms, setRooms] = useState<RoomWithImages[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [maxPrice, setMaxPrice] = useState<number>(1000000);
  const [minCapacity, setMinCapacity] = useState<number>(1);
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("All");
  const [onlyFeatured, setOnlyFeatured] = useState<boolean>(false);

  useEffect(() => {
    async function loadRooms() {
      setLoading(true);
      try {
        const data = await getRoomsFromSupabase();
        setRooms(data);
      } catch (err) {
        console.error("Failed to load rooms:", err);
      } finally {
        setLoading(false);
      }
    }
    loadRooms();
  }, []);

  // Filter calculation
  const filteredRooms = rooms.filter((room) => {
    // Search query
    const matchesSearch =
      searchQuery.trim() === "" ||
      room.room_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.room_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (room.description && room.description.toLowerCase().includes(searchQuery.toLowerCase()));

    // Room Type
    const matchesType = selectedType === "All" || room.room_type === selectedType;

    // Price
    const matchesPrice = Number(room.price_per_night) <= maxPrice;

    // Capacity
    const matchesCapacity = room.capacity >= minCapacity;

    // Availability
    const matchesAvailability = availabilityFilter === "All" || room.status === availabilityFilter;

    // Featured
    const matchesFeatured = !onlyFeatured || room.featured === true;

    return (
      matchesSearch &&
      matchesType &&
      matchesPrice &&
      matchesCapacity &&
      matchesAvailability &&
      matchesFeatured
    );
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteNav transparent={false} />

      {/* Hero Banner */}
      <div className="pt-32 pb-16 bg-surface-container-low border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-xs font-semibold uppercase tracking-widest">
            <span>✨</span> Private Sanctuary
          </div>
          <h1 className="font-display text-4xl md:text-6xl text-primary font-semibold">
            Our Suites & Accommodations
          </h1>
          <p className="text-on-surface-variant max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Every room is a private world — thoughtfully designed with warm textures, brass accents,
            and floor-to-ceiling windows framing the Atlantic coastline.
          </p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-margin-mobile md:px-margin-desktop py-12 space-y-8">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search suites by name, description or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary text-primary"
              />
              <svg
                className="w-5 h-5 text-on-surface-variant absolute left-3.5 top-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>

            {/* Featured Toggle & Reset */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOnlyFeatured(!onlyFeatured)}
                className={`px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider border transition-colors flex items-center gap-1.5 ${
                  onlyFeatured
                    ? "bg-amber-50 border-amber-300 text-amber-900"
                    : "bg-surface-container-low border-outline-variant/60 text-on-surface-variant hover:border-secondary"
                }`}
              >
                <Icon name="star" filled={onlyFeatured} size={16} />
                Featured Only
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedType("All");
                  setMaxPrice(1000000);
                  setMinCapacity(1);
                  setAvailabilityFilter("All");
                  setOnlyFeatured(false);
                }}
                className="px-4 py-3 bg-surface-container-low hover:bg-surface-container border border-outline-variant/60 text-on-surface-variant rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Filter Pills Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-outline-variant/30 text-xs">
            {/* Room Type */}
            <div className="space-y-1.5">
              <label className="font-semibold text-primary uppercase tracking-wider text-[11px]">
                Room Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-secondary text-primary font-medium"
              >
                <option value="All">All Room Categories</option>
                {ROOM_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center font-semibold uppercase tracking-wider text-[11px] text-primary">
                <span>Max Price:</span>
                <span className="text-secondary font-bold">{formatNaira(maxPrice)}</span>
              </div>
              <input
                type="range"
                min="50000"
                max="1000000"
                step="25000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-secondary cursor-pointer"
              />
            </div>

            {/* Capacity Filter */}
            <div className="space-y-1.5">
              <label className="font-semibold text-primary uppercase tracking-wider text-[11px]">
                Guests Capacity
              </label>
              <select
                value={minCapacity}
                onChange={(e) => setMinCapacity(Number(e.target.value))}
                className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-secondary text-primary font-medium"
              >
                <option value={1}>Any Capacity (1+ Guests)</option>
                <option value={2}>2+ Guests</option>
                <option value={4}>4+ Guests</option>
                <option value={6}>6+ Guests</option>
              </select>
            </div>

            {/* Availability Filter */}
            <div className="space-y-1.5">
              <label className="font-semibold text-primary uppercase tracking-wider text-[11px]">
                Availability Status
              </label>
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-secondary text-primary font-medium"
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available Now</option>
                <option value="Occupied">Currently Occupied</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-on-surface-variant px-1">
          <span>
            Showing <strong className="text-primary">{filteredRooms.length}</strong> of{" "}
            {rooms.length} accommodations
          </span>
          {onlyFeatured && (
            <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-semibold text-[11px]">
              Filtering Featured Only
            </span>
          )}
        </div>

        {/* Room Cards Grid */}
        {loading ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-primary">
              Fetching Atlantic suites catalog...
            </p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="bg-white rounded-2xl border border-outline-variant/60 p-12 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 bg-surface-container-low rounded-full flex items-center justify-center mx-auto text-on-surface-variant">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h3 className="font-display text-2xl font-semibold text-primary">
              No Matching Accommodations
            </h3>
            <p className="text-xs text-on-surface-variant max-w-md mx-auto">
              We couldn't find any rooms matching your current search parameters. Try widening your
              price range or resetting your category filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedType("All");
                setMaxPrice(1000000);
                setMinCapacity(1);
                setAvailabilityFilter("All");
                setOnlyFeatured(false);
              }}
              className="px-6 py-2.5 bg-primary text-white rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredRooms.map((room, idx) => (
              <RoomCard key={room.id} room={room} index={idx} />
            ))}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

function RoomCard({ room, index }: { room: RoomWithImages; index: number }) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const images =
    room.room_images && room.room_images.length > 0
      ? room.room_images.map((img) => img.image_url)
      : [
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
        ];

  const targetSlug = room.slug || room.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (index % 2) * 0.1, duration: 0.5 }}
      className="bg-white rounded-2xl overflow-hidden border border-outline-variant/60 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
    >
      {/* Image Gallery Header */}
      <div className="relative aspect-[16/10] overflow-hidden bg-black/5">
        <img
          src={images[activeImageIndex]}
          alt={room.room_name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />

        {/* Badges Overlay */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
          {/* Room Type Tag */}
          <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-primary text-[11px] font-semibold uppercase tracking-wider rounded-full shadow-sm">
            {room.room_type}
          </span>

          {/* Availability Badge */}
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-md ${
              room.status === "Available"
                ? "bg-emerald-500/90 text-white"
                : room.status === "Occupied"
                  ? "bg-amber-500/90 text-white"
                  : "bg-rose-500/90 text-white"
            }`}
          >
            {room.status}
          </span>
        </div>

        {/* Image Dots Indicator */}
        {images.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveImageIndex(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === activeImageIndex ? "bg-white w-5" : "bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}

        {/* Featured Star */}
        {room.featured && (
          <div className="absolute bottom-3 left-4 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-md flex items-center gap-1 shadow">
            <Icon name="star" filled size={12} /> Featured
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-6 md:p-8 flex-1 flex flex-col justify-between space-y-6">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono text-secondary uppercase font-semibold">
                Suite #{room.room_number}
              </span>
              <h3 className="font-display text-2xl font-semibold text-primary mt-0.5">
                {room.room_name}
              </h3>
            </div>
          </div>

          <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
            {room.description}
          </p>

          {/* Specs bar */}
          <div className="flex items-center gap-4 text-xs font-medium text-on-surface-variant pt-2 border-t border-outline-variant/30">
            <span className="flex items-center gap-1">🛏️ {room.bed_type}</span>
            <span>•</span>
            <span className="flex items-center gap-1">👥 {room.capacity} Guests</span>
            <span>•</span>
            <span className="flex items-center gap-1">📐 {room.size}</span>
          </div>

          {/* Amenities Badges */}
          {room.amenities && room.amenities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {room.amenities.slice(0, 4).map((amenity, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 bg-surface-container text-on-surface-variant text-[10px] font-medium rounded"
                >
                  {amenity}
                </span>
              ))}
              {room.amenities.length > 4 && (
                <span className="px-2 py-0.5 bg-surface-container text-secondary text-[10px] font-semibold rounded">
                  +{room.amenities.length - 4} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer: Price & View Details */}
        <div className="flex items-center justify-between pt-4 border-t border-outline-variant/40">
          <div>
            <div className="font-display text-2xl font-semibold text-primary">
              {formatNaira(Number(room.price_per_night))}
            </div>
            <span className="text-[11px] text-on-surface-variant font-medium">
              per night (excl. VAT)
            </span>
          </div>

          <Link
            to="/rooms/$slug"
            params={{ slug: targetSlug }}
            className="px-5 py-2.5 bg-primary text-white hover:bg-primary-container text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5"
          >
            View Details →
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
