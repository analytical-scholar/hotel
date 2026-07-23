import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon } from "@/components/site/Icon";
import { ROOMS, formatNaira } from "@/data/rooms";
import { Section, Eyebrow } from "./index";

export const Route = createFileRoute("/rooms/$slug")({
  loader: ({ params }) => {
    const room = ROOMS.find((r) => r.slug === params.slug);
    if (!room) throw notFound();
    return { room };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Suite not found | Skyline Suites" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { room } = loaderData;
    return {
      meta: [
        { title: `${room.name} | Skyline Suites Lagos` },
        { name: "description", content: room.short },
        { property: "og:title", content: `${room.name} | Skyline Suites Lagos` },
        { property: "og:description", content: room.short },
        { property: "og:image", content: room.hero },
        { name: "twitter:image", content: room.hero },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteNav transparent={false} />
      <div className="pt-40 pb-32 text-center px-margin-mobile">
        <h1 className="font-display text-4xl text-primary">Suite not found</h1>
        <Link to="/rooms" className="text-secondary mt-4 inline-block underline">
          Back to all rooms
        </Link>
      </div>
      <SiteFooter />
    </div>
  ),
  errorComponent: ({ error, reset }) => (
    <div className="min-h-screen p-20 text-center">
      <h1 className="font-display text-3xl text-primary">Something went wrong</h1>
      <p className="text-on-surface-variant mt-2">{error.message}</p>
      <button onClick={reset} className="mt-6 text-secondary underline">
        Retry
      </button>
    </div>
  ),
  component: RoomDetail,
});

function RoomDetail() {
  const { room } = Route.useLoaderData();
  const gallery = [room.hero, ...room.images];
  const [active, setActive] = useState(0);

  return (
    <div className="min-h-screen bg-background">
      <SiteNav transparent={false} />

      <div className="pt-28 max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop">
        <Link
          to="/rooms"
          className="text-sm text-on-surface-variant hover:text-primary inline-flex items-center gap-1.5"
        >
          <Icon name="arrow_back" size={16} /> All Rooms
        </Link>
      </div>

      <Section>
        {/* Gallery */}
        <div className="grid lg:grid-cols-[1fr_auto] gap-6 mb-14">
          <motion.div
            key={active}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="aspect-[16/10] rounded-2xl overflow-hidden luxury-shadow-lg bg-surface-container"
          >
            <img src={gallery[active]} alt={room.name} className="w-full h-full object-cover" />
          </motion.div>
          <div className="flex lg:flex-col gap-3 overflow-auto no-scrollbar">
            {gallery.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`shrink-0 w-24 h-24 lg:w-28 lg:h-28 rounded-lg overflow-hidden border-2 transition-all ${
                  active === i
                    ? "border-secondary scale-105"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-12">
          {/* Content */}
          <div>
            <Eyebrow>{room.tagline}</Eyebrow>
            <h1 className="font-display text-5xl md:text-6xl text-primary mt-3 leading-tight">
              {room.name}
            </h1>
            <div className="flex items-center gap-6 mt-5 text-sm text-on-surface-variant">
              <span className="flex items-center gap-1.5 text-secondary">
                <Icon name="star" filled size={18} /> {room.rating}
                <span className="text-on-surface-variant ml-1">({room.reviews} reviews)</span>
              </span>
            </div>

            <p className="text-on-surface-variant mt-8 leading-relaxed text-lg">{room.long}</p>

            <div className="grid grid-cols-3 gap-5 mt-10">
              {[
                { i: "king_bed", label: room.bed },
                { i: "group", label: room.guests },
                { i: "crop_free", label: room.size },
              ].map((s) => (
                <div key={s.label} className="bg-surface-container-low rounded-xl p-5 text-center">
                  <Icon name={s.i} size={26} className="text-secondary" />
                  <p className="text-sm text-on-surface mt-2 font-medium">{s.label}</p>
                </div>
              ))}
            </div>

            <h2 className="font-display text-2xl text-primary mt-14 mb-6">Amenities</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {room.amenities.map((a: { icon: string; label: string }) => (
                <div key={a.label} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                    <Icon name={a.icon} size={18} />
                  </div>
                  <span className="text-sm text-on-surface">{a.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Booking sidebar */}
          <aside>
            <div className="sticky top-28 bg-white rounded-2xl luxury-shadow-lg p-7">
              <div className="flex items-baseline justify-between mb-6">
                <div>
                  <span className="font-display text-4xl text-primary font-semibold">
                    {formatNaira(room.price)}
                  </span>
                  <span className="text-sm text-on-surface-variant"> /night</span>
                </div>
                <div className="flex items-center gap-1 text-secondary text-sm">
                  <Icon name="star" filled size={16} /> {room.rating}
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Check-in" type="date" />
                  <Field label="Check-out" type="date" />
                </div>
                <Field label="Guests" select>
                  <option>1 Guest</option>
                  <option>2 Guests</option>
                  <option>3 Guests</option>
                  <option>4 Guests</option>
                </Field>
              </div>

              <button className="w-full mt-6 bg-secondary-container text-on-secondary-container py-4 rounded-md text-sm font-semibold uppercase tracking-[0.1em] hover:scale-[0.98] transition-transform">
                Reserve Now
              </button>
              <p className="text-xs text-on-surface-variant text-center mt-4">
                You won't be charged yet — complimentary cancellation up to 48h before arrival.
              </p>

              <div className="border-t border-outline-variant mt-6 pt-6 space-y-2 text-sm text-on-surface-variant">
                <div className="flex justify-between">
                  <span>Nightly rate</span>
                  <span>{formatNaira(room.price)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service charge</span>
                  <span>{formatNaira(Math.round(room.price * 0.075))}</span>
                </div>
                <div className="flex justify-between text-primary font-semibold pt-3 border-t border-outline-variant/50">
                  <span>Estimated total</span>
                  <span>{formatNaira(Math.round(room.price * 1.075))}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </Section>

      <SiteFooter />
    </div>
  );
}

function Field({
  label,
  type,
  select,
  children,
}: {
  label: string;
  type?: string;
  select?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
        {label}
      </span>
      {select ? (
        <select className="bg-surface-container-low text-on-surface rounded-md px-3 py-3 text-sm border border-outline-variant focus:outline-none focus:border-secondary">
          {children}
        </select>
      ) : (
        <input
          type={type}
          className="bg-surface-container-low text-on-surface rounded-md px-3 py-3 text-sm border border-outline-variant focus:outline-none focus:border-secondary"
        />
      )}
    </label>
  );
}
