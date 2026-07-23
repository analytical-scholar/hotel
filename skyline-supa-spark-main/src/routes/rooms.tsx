import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon } from "@/components/site/Icon";
import { ROOMS, formatNaira } from "@/data/rooms";
import { Section, Eyebrow } from "./index";

export const Route = createFileRoute("/rooms")({
  head: () => ({
    meta: [
      { title: "Suites & Rooms | Skyline Suites Lagos" },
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
      { property: "og:image", content: ROOMS[0].hero },
      { name: "twitter:image", content: ROOMS[0].hero },
    ],
  }),
  component: RoomsPage,
});

function RoomsPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNav transparent={false} />

      <div className="pt-32 pb-16 bg-surface-container-low border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop text-center">
          <Eyebrow>Accommodations</Eyebrow>
          <h1 className="font-display text-5xl md:text-6xl text-primary mt-4">
            Our Suites & Rooms
          </h1>
          <p className="text-on-surface-variant mt-5 max-w-2xl mx-auto leading-relaxed">
            Every room is a private world — thoughtfully designed with warm textures, gold accents
            and floor-to-ceiling windows framing the Lagos skyline or the Atlantic beyond.
          </p>
        </div>
      </div>

      <Section>
        <div className="grid md:grid-cols-2 gap-10">
          {ROOMS.map((r, i) => (
            <motion.div
              key={r.slug}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: (i % 2) * 0.1, duration: 0.6 }}
            >
              <Link
                to="/rooms/$slug"
                params={{ slug: r.slug }}
                className="group block bg-white rounded-2xl overflow-hidden luxury-shadow hover:luxury-shadow-lg transition-all"
              >
                <div className="aspect-[16/10] overflow-hidden relative">
                  <img
                    src={r.hero}
                    alt={r.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-primary text-xs uppercase tracking-[0.12em] font-semibold px-3 py-1.5 rounded-full">
                    {r.tagline}
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <h3 className="font-display text-3xl text-primary">{r.name}</h3>
                    <div className="flex items-center gap-1 text-secondary text-sm shrink-0">
                      <Icon name="star" filled size={16} /> {r.rating}
                    </div>
                  </div>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{r.short}</p>

                  <div className="flex gap-5 mt-6 text-xs uppercase tracking-[0.08em] text-on-surface-variant">
                    <span className="flex items-center gap-1.5">
                      <Icon name="king_bed" size={16} /> {r.bed}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Icon name="group" size={16} /> {r.guests}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Icon name="crop_free" size={16} /> {r.size}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between mt-6 pt-6 border-t border-outline-variant/50">
                    <div>
                      <span className="font-display text-3xl text-primary font-semibold">
                        {formatNaira(r.price)}
                      </span>
                      <span className="text-xs text-on-surface-variant"> /night</span>
                    </div>
                    <span className="bg-secondary-container text-on-secondary-container px-5 py-2.5 rounded-md text-xs uppercase tracking-[0.1em] font-semibold group-hover:scale-[0.97] transition-transform">
                      View Suite
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </Section>

      <SiteFooter />
    </div>
  );
}
