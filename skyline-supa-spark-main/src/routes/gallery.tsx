import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ROOMS } from "@/data/rooms";
import { Section, Eyebrow } from "./index";

const IMAGES = [
  ...ROOMS.flatMap((r) => [r.hero, ...r.images]),
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBEZ0XjTAKUYY7WPPaFJKA3W8ZuBGH9x0nqMKGxHwCbnYJIfQeQwovxOFhrDBEJl-nn9ftMcw6uzZimIvQmXATV7NR8mFvSXQO2LNXKMBnh-htgWkQxjjMDACX2CGuvcOwmSHIU7EK9INHhSVoc4bMV7QMlSTOoWzsjqmS_x-6-D0dtbEBrGH_o9U5xF6QhWzBpO_pl9Fx-XvLD7YOELdcrPq7FdKG76xnQuDCRe83VqhCnZAV7ZAJ7",
];

const CATEGORIES = ["All", "Suites", "Rooms", "Dining", "Amenities"] as const;

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery | Skyline Suites Lagos" },
      {
        name: "description",
        content:
          "A visual journey through Skyline Suites — our rooms, dining, spa and rooftop amenities in Lekki, Lagos.",
      },
      { property: "og:title", content: "Gallery | Skyline Suites Lagos" },
      {
        property: "og:description",
        content: "A visual journey through the Skyline Suites property.",
      },
      { property: "og:image", content: IMAGES[0] },
      { name: "twitter:image", content: IMAGES[0] },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("All");
  const [lightbox, setLightbox] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <SiteNav transparent={false} />

      <div className="pt-32 pb-12 bg-surface-container-low border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop text-center">
          <Eyebrow>Visual Journey</Eyebrow>
          <h1 className="font-display text-5xl md:text-6xl text-primary mt-4">Gallery</h1>
          <p className="text-on-surface-variant mt-5 max-w-2xl mx-auto">
            Step inside Skyline Suites through our lens — architecture, light, and the quiet luxury
            of everyday life above the Atlantic.
          </p>
        </div>
      </div>

      <Section>
        <div className="flex justify-center gap-2 flex-wrap mb-12">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.1em] font-semibold transition-all ${
                cat === c
                  ? "bg-primary text-white luxury-shadow"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 [column-fill:_balance]">
          {IMAGES.map((src, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 6) * 0.05, duration: 0.4 }}
              onClick={() => setLightbox(src)}
              className="mb-4 block w-full break-inside-avoid overflow-hidden rounded-xl luxury-shadow group"
            >
              <img
                src={src}
                alt=""
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700"
                style={{ aspectRatio: `${1 + ((i * 7) % 5) * 0.15}` }}
              />
            </motion.button>
          ))}
        </div>
      </Section>

      {lightbox && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-6 cursor-zoom-out"
          onClick={() => setLightbox(null)}
        >
          <img
            src={lightbox}
            alt=""
            className="max-h-[90vh] max-w-[92vw] rounded-lg object-contain"
          />
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
