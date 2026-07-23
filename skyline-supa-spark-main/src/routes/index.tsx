import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon } from "@/components/site/Icon";
import { ROOMS, formatNaira } from "@/data/rooms";

const HERO =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBEZ0XjTAKUYY7WPPaFJKA3W8ZuBGH9x0nqMKGxHwCbnYJIfQeQwovxOFhrDBEJl-nn9ftMcw6uzZimIvQmXATV7NR8mFvSXQO2LNXKMBnh-htgWkQxjjMDACX2CGuvcOwmSHIU7EK9INHhSVoc4bMV7QMlSTOoWzsjqmS_x-6-D0dtbEBrGH_o9U5xF6QhWzBpO_pl9Fx-XvLD7YOELdcrPq7FdKG76xnQuDCRe83VqhCnZAV7ZAJ7";

const AMENITIES = [
  {
    icon: "restaurant",
    title: "Michelin-Grade Dining",
    body: "Rooftop bistro helmed by an award-winning Chef.",
  },
  {
    icon: "spa",
    title: "Skyline Spa",
    body: "Signature treatments overlooking the Atlantic Ocean.",
  },
  {
    icon: "pool",
    title: "Infinity Pool",
    body: "Two-storey infinity pool with private cabana service.",
  },
  {
    icon: "fitness_center",
    title: "24/7 Fitness Club",
    body: "Precor gym with personal trainer on request.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "An unparalleled experience of luxury. The infinity pool at sunset is unforgettable, and the service is simply the finest in Lagos.",
    name: "Adaeze O.",
    location: "Lagos",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBUFyKe1nnCsdY1FUn_ImxAWK--_l1Fkbv2sSj1AWmwlqmoDvBOFOD1sMTC-KY7YGiMuJ1AVBHVSjBmv2Rq_ZWH0YW1EJEZ-A3aefo2NoWk-YW6l73KDgw13v0j5vRp8LMeb7C_QDh5b93qbYCwAgqTsG5FKGGP8x9M4z0kr6cUELsWc4mghfwuIiHu6VrjP7HcExGJU8Lop9wIVfW9jm3xzz4wgJlrQb-a-oW-nlrjbAeavdcrf3ov",
  },
  {
    quote:
      "The suite was breathtaking, but it was the attentive service that stole the show. A true five-star, world-class experience.",
    name: "Femi A.",
    location: "London, UK",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAiwuIeH9GaOsFTXaeOTSA6UAqe4prwxb2FdWQwHW6cFqSAOfLwlF0Hzy5PbLYjLzY-yQzHVBHKvxE0e-JXwqoy5DAKZP99gwoQPjrbtj0GS4uPXpb6bYtRe8dl3Fp5NNlBcTHcMv2QPtjxhx4XiVsHfEHxXd_zzP7iVLPWSHHUOJx2S25xVBypDkJgBcbY3G9NKemn1MvKmHjcO_ykJZW9wsBRHkQVMBSGnnyw9WsARP-ETfWEmS4W",
  },
  {
    quote:
      "From the ambient lighting to the perfectly plated breakfast — every detail was flawless. Skyline sets a new bar for hospitality in Nigeria.",
    name: "Zainab K.",
    location: "Abuja",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCk0iBUeUgeHelZ7lHKrZDrHc8oTX1c62ClCEQOR3q_pI_gBXAOD8mB35urwrIL1YsxNRPmvTgU9GxrEQPd7-6h27iDBnu2s8ur5wcHfQoUq_-p8ZpNAy0i6uSY2LHDMe8DPk9EDdrIVDPfcqO_dLmJUBUv23dHfNCJHXG_-VJoNGGdw8YyxSlEeUyE-hf4ncwzaLIn3LFOUD75Xt6cIYSlgnc4vZ07eLmZ7lg22RIepFoCyYcpTfxD",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Skyline Suites | Luxury Hotel in Lekki, Lagos" },
      {
        name: "description",
        content:
          "Discover Skyline Suites — a five-star sanctuary in Lekki, Lagos with panoramic Atlantic views, Michelin-grade dining and 24/7 concierge.",
      },
      { property: "og:title", content: "Skyline Suites | Luxury Hotel in Lekki, Lagos" },
      {
        property: "og:description",
        content:
          "A five-star sanctuary in Lekki, Lagos with panoramic Atlantic views, Michelin-grade dining and 24/7 concierge.",
      },
      { property: "og:image", content: HERO },
      { name: "twitter:image", content: HERO },
    ],
  }),
  component: Home,
});

function Home() {
  const featured = ROOMS.slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <SiteNav transparent />

      {/* HERO */}
      <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden">
        <motion.div
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 8, ease: "easeOut" }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/70" />
        <div className="relative h-full flex flex-col items-center justify-center text-center px-margin-mobile md:px-margin-desktop">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-secondary-container uppercase tracking-[0.35em] text-xs md:text-sm mb-6"
          >
            Lekki · Lagos · Nigeria
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.9 }}
            className="font-display text-white text-5xl md:text-7xl lg:text-8xl font-semibold leading-[1.05] max-w-5xl"
          >
            An Elevated Escape
            <br />
            <span className="italic font-normal text-secondary-fixed">Above the Atlantic</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.9 }}
            className="text-white/85 max-w-2xl mt-8 text-lg md:text-xl leading-relaxed"
          >
            A sanctuary of refined luxury perched above the Lekki coastline — where modern
            architecture meets the timeless art of Nigerian hospitality.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.8 }}
            className="mt-10 flex flex-wrap gap-4 justify-center"
          >
            <Link
              to="/rooms"
              className="bg-secondary-container text-on-secondary-container px-8 py-4 rounded-md text-sm font-semibold uppercase tracking-[0.1em] luxury-shadow-lg hover:scale-[0.97] transition-transform"
            >
              Reserve Your Suite
            </Link>
            <Link
              to="/gallery"
              className="border border-white/60 text-white px-8 py-4 rounded-md text-sm font-semibold uppercase tracking-[0.1em] hover:bg-white/10 transition-colors"
            >
              Explore the Property
            </Link>
          </motion.div>
        </div>

        {/* Availability bar */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.9 }}
          className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 w-[min(1100px,92vw)] bg-white/95 backdrop-blur-md luxury-shadow-lg rounded-xl px-6 py-5 items-end gap-6"
        >
          <Field label="Check-in" type="date" />
          <Field label="Check-out" type="date" />
          <Field label="Guests" select>
            <option>1 Guest</option>
            <option>2 Guests</option>
            <option>3 Guests</option>
            <option>4 Guests</option>
          </Field>
          <Field label="Room" select>
            <option>Any Room</option>
            {ROOMS.map((r) => (
              <option key={r.slug}>{r.name}</option>
            ))}
          </Field>
          <Link
            to="/rooms"
            className="bg-primary text-white px-6 py-3.5 rounded-md text-sm font-semibold uppercase tracking-[0.08em] hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            Check Availability
          </Link>
        </motion.div>
      </section>

      {/* WELCOME */}
      <Section>
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <Eyebrow>The Skyline Standard</Eyebrow>
            <h2 className="font-display text-4xl md:text-5xl text-primary mt-4 leading-tight">
              A modern icon of Nigerian hospitality.
            </h2>
            <p className="text-on-surface-variant mt-6 leading-relaxed">
              Skyline Suites is where minimalist architecture, warm oak textures and considered gold
              accents meet unmatched service. Every detail — from the hand-thrown ceramics in your
              suite to the twilight jazz on our rooftop — is designed to feel effortless, personal,
              and quietly exceptional.
            </p>
            <div className="grid grid-cols-3 gap-6 mt-10">
              {[
                { k: "5★", v: "Rated in Lagos" },
                { k: "24/7", v: "Butler Service" },
                { k: "18F", v: "Ocean Panorama" },
              ].map((s) => (
                <div key={s.v}>
                  <p className="font-display text-4xl text-secondary">{s.k}</p>
                  <p className="text-xs uppercase tracking-[0.1em] text-on-surface-variant mt-2">
                    {s.v}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="aspect-[4/5] overflow-hidden rounded-2xl luxury-shadow-lg">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA9wgvBWWGRp09ANhZuAt-vhOnMH0v2n7ITxE8dJq0aWZjJ8oV73YJ8k1qKQvLo9nOL55n_hxL78F6Dq3T0eeLzt-1s5NR8jXBWCJDlgxDzsGWMbmXcvXHTuT_fJx6XjO2xd_pxaJyKcgxAaMB5wcArMxJ9GkAEK7oXQzODZR9LFHhU"
                onError={(e) => ((e.currentTarget as HTMLImageElement).src = HERO)}
                alt="Skyline lobby"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-primary text-white p-6 rounded-xl luxury-shadow-lg max-w-[220px]">
              <p className="font-display italic text-lg leading-snug">
                "Lagos's most elegant address."
              </p>
              <p className="text-xs uppercase tracking-[0.12em] text-secondary-fixed-dim mt-3">
                — Condé Nast Traveler
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* FEATURED SUITES */}
      <Section className="bg-surface-container-low">
        <div className="flex items-end justify-between flex-wrap gap-6 mb-14">
          <div>
            <Eyebrow>Featured Accommodations</Eyebrow>
            <h2 className="font-display text-4xl md:text-5xl text-primary mt-4 max-w-xl leading-tight">
              Our most sought-after suites.
            </h2>
          </div>
          <Link
            to="/rooms"
            className="text-secondary text-sm uppercase tracking-[0.1em] font-semibold inline-flex items-center gap-2 hover:gap-3 transition-all"
          >
            View All Rooms <Icon name="arrow_forward" size={18} />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {featured.map((room, i) => (
            <motion.div
              key={room.slug}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
            >
              <Link
                to="/rooms/$slug"
                params={{ slug: room.slug }}
                className="block bg-white rounded-2xl overflow-hidden luxury-shadow hover:luxury-shadow-lg transition-all group"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={room.hero}
                    alt={room.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-7">
                  <p className="text-xs uppercase tracking-[0.12em] text-secondary font-semibold">
                    {room.tagline}
                  </p>
                  <h3 className="font-display text-2xl text-primary mt-2 mb-3">{room.name}</h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{room.short}</p>
                  <div className="flex items-baseline justify-between mt-6 pt-6 border-t border-outline-variant/50">
                    <div>
                      <span className="font-display text-2xl text-primary font-semibold">
                        {formatNaira(room.price)}
                      </span>
                      <span className="text-xs text-on-surface-variant"> /night</span>
                    </div>
                    <span className="text-secondary text-sm uppercase tracking-[0.08em] font-semibold">
                      Details →
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* AMENITIES */}
      <Section>
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Eyebrow>The Skyline Experience</Eyebrow>
          <h2 className="font-display text-4xl md:text-5xl text-primary mt-4 leading-tight">
            Every detail, considered.
          </h2>
          <p className="text-on-surface-variant mt-5 leading-relaxed">
            From dawn yoga on the rooftop to late-night jazz in our lounge, discover a curated world
            of amenities designed for the modern connoisseur.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {AMENITIES.map((a, i) => (
            <motion.div
              key={a.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="bg-white p-8 rounded-2xl luxury-shadow hover:-translate-y-1 transition-transform"
            >
              <div className="w-14 h-14 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center mb-5">
                <Icon name={a.icon} size={26} />
              </div>
              <h3 className="font-display text-xl text-primary mb-2">{a.title}</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">{a.body}</p>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            to="/amenities"
            className="inline-flex items-center gap-2 text-primary font-semibold uppercase tracking-[0.08em] text-sm hover:gap-3 transition-all"
          >
            Explore All Amenities <Icon name="arrow_forward" size={18} />
          </Link>
        </div>
      </Section>

      {/* TESTIMONIALS */}
      <Section className="bg-primary text-white relative overflow-hidden">
        <div className="text-center mb-16 relative">
          <p className="uppercase tracking-[0.15em] text-secondary-fixed-dim text-xs font-semibold">
            Guest Reflections
          </p>
          <h2 className="font-display text-4xl md:text-5xl mt-4">Words from our guests.</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8"
            >
              <div className="flex text-secondary-fixed-dim mb-5">
                {[...Array(5)].map((_, i) => (
                  <Icon key={i} name="star" filled size={18} />
                ))}
              </div>
              <p className="font-display italic text-lg leading-relaxed text-white/90">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-4 mt-8 pt-6 border-t border-white/10">
                <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-xs text-white/60 uppercase tracking-[0.1em]">{t.location}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <Section>
        <div className="bg-gradient-to-br from-primary to-primary-container rounded-3xl px-8 md:px-20 py-20 text-center text-white luxury-shadow-lg">
          <Eyebrow className="text-secondary-fixed-dim">Reserve Your Stay</Eyebrow>
          <h2 className="font-display text-4xl md:text-5xl mt-4 max-w-2xl mx-auto leading-tight">
            Your elevated escape awaits.
          </h2>
          <p className="text-white/80 mt-5 max-w-xl mx-auto">
            Enjoy complimentary breakfast, late check-out, and a signature welcome cocktail when you
            book directly with us.
          </p>
          <Link
            to="/rooms"
            className="inline-block mt-10 bg-secondary-container text-on-secondary-container px-10 py-4 rounded-md text-sm font-semibold uppercase tracking-[0.1em] hover:scale-[0.97] transition-transform"
          >
            Book Direct
          </Link>
        </div>
      </Section>

      <SiteFooter />
    </div>
  );
}

/* ---------- shared UI ---------- */
export function Section({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop py-section">
        {children}
      </div>
    </section>
  );
}

export function Eyebrow({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`uppercase tracking-[0.15em] text-secondary text-xs font-semibold ${className}`}>
      {children}
    </p>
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
    <label className="flex-1 min-w-[130px] flex flex-col gap-1.5">
      <span className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
        {label}
      </span>
      {select ? (
        <select className="bg-transparent text-on-surface font-medium border-b border-outline-variant py-1.5 focus:outline-none focus:border-secondary">
          {children}
        </select>
      ) : (
        <input
          type={type}
          className="bg-transparent text-on-surface font-medium border-b border-outline-variant py-1.5 focus:outline-none focus:border-secondary"
        />
      )}
    </label>
  );
}
