import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon } from "@/components/site/Icon";
import { Section, Eyebrow } from "./index";

const RATING = 4.9;
const TOTAL = 486;
const BREAKDOWN = [
  { label: "Cleanliness", value: 4.9 },
  { label: "Service", value: 5.0 },
  { label: "Location", value: 4.8 },
  { label: "Amenities", value: 4.9 },
  { label: "Value", value: 4.7 },
];

const REVIEWS = [
  {
    name: "Adaeze O.",
    location: "Lagos",
    stars: 5,
    date: "2 weeks ago",
    room: "Presidential Sky Suite",
    body: "An unparalleled experience. The infinity pool at sunset is unforgettable and the butler service went beyond every expectation. The best hotel stay of my life.",
  },
  {
    name: "Femi A.",
    location: "London, UK",
    stars: 5,
    date: "1 month ago",
    room: "Executive Business Suite",
    body: "The suite was breathtaking. Fast wifi, a real desk, and an extraordinary rooftop dinner. A true five-star world-class experience I'll recommend to my whole team.",
  },
  {
    name: "Zainab K.",
    location: "Abuja",
    stars: 5,
    date: "1 month ago",
    room: "Ocean View Deluxe",
    body: "From the lighting to the perfectly plated breakfast, every detail was flawless. Skyline sets a new bar for hospitality in Nigeria.",
  },
  {
    name: "David M.",
    location: "New York, USA",
    stars: 4,
    date: "2 months ago",
    room: "Deluxe Room",
    body: "Outstanding property with impeccable design. The rooftop bar is one of the best in Lagos. Only note — arrival parking got busy on a Friday night.",
  },
  {
    name: "Nia P.",
    location: "Accra, Ghana",
    stars: 5,
    date: "3 months ago",
    room: "Standard Room",
    body: "Even the standard rooms feel like suites elsewhere. Warm, clean, quiet, and the concierge remembered my name every time.",
  },
  {
    name: "Tunde S.",
    location: "Lagos",
    stars: 5,
    date: "3 months ago",
    room: "Presidential Sky Suite",
    body: "We celebrated our anniversary here. The team surprised us with a private dinner on the terrace. Faultless.",
  },
];

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Guest Reviews | Skyline Suites Lagos" },
      {
        name: "description",
        content:
          "Read real guest reviews of Skyline Suites Lagos — a 4.9-star luxury hotel in Lekki with 486+ reviews.",
      },
      { property: "og:title", content: "Guest Reviews | Skyline Suites Lagos" },
      {
        property: "og:description",
        content: "A 4.9-star luxury hotel with 486+ verified guest reviews.",
      },
    ],
  }),
  component: ReviewsPage,
});

function ReviewsPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNav transparent={false} />

      <div className="pt-32 pb-12 bg-surface-container-low border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop text-center">
          <Eyebrow>Guest Reflections</Eyebrow>
          <h1 className="font-display text-5xl md:text-6xl text-primary mt-4">Reviews</h1>
        </div>
      </div>

      <Section>
        <div className="grid lg:grid-cols-[380px_1fr] gap-12">
          <aside className="bg-white rounded-2xl luxury-shadow p-8 h-fit lg:sticky lg:top-28">
            <div className="text-center">
              <p className="font-display text-6xl text-primary font-semibold">{RATING}</p>
              <div className="flex justify-center text-secondary mt-2">
                {[...Array(5)].map((_, i) => (
                  <Icon key={i} name="star" filled size={22} />
                ))}
              </div>
              <p className="text-sm text-on-surface-variant mt-2">Based on {TOTAL} reviews</p>
            </div>

            <div className="border-t border-outline-variant/50 mt-6 pt-6 space-y-3">
              {BREAKDOWN.map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-on-surface-variant">{b.label}</span>
                    <span className="text-primary font-semibold">{b.value.toFixed(1)}</span>
                  </div>
                  <div className="h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(b.value / 5) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className="h-full bg-secondary"
                    />
                  </div>
                </div>
              ))}
            </div>
          </aside>

          <div className="space-y-6">
            {REVIEWS.map((r, i) => (
              <motion.article
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.5 }}
                className="bg-white rounded-2xl luxury-shadow p-7"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <p className="font-display text-lg text-primary font-semibold">{r.name}</p>
                    <p className="text-xs text-on-surface-variant uppercase tracking-[0.1em] mt-1">
                      {r.location} · {r.date}
                    </p>
                  </div>
                  <div className="flex text-secondary">
                    {[...Array(r.stars)].map((_, i) => (
                      <Icon key={i} name="star" filled size={16} />
                    ))}
                    {[...Array(5 - r.stars)].map((_, i) => (
                      <Icon key={i} name="star" size={16} className="opacity-30" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-secondary uppercase tracking-[0.1em] mt-3 font-semibold">
                  Stayed in — {r.room}
                </p>
                <p className="text-on-surface-variant mt-4 leading-relaxed">"{r.body}"</p>
              </motion.article>
            ))}
          </div>
        </div>
      </Section>

      <SiteFooter />
    </div>
  );
}
