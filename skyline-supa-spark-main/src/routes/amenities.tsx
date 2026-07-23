import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon } from "@/components/site/Icon";
import { Section, Eyebrow } from "./index";

const GROUPS = [
  {
    title: "Wellness & Recreation",
    items: [
      {
        icon: "spa",
        name: "Skyline Spa",
        desc: "Signature body & facial treatments overlooking the Atlantic.",
      },
      {
        icon: "pool",
        name: "Infinity Pool",
        desc: "Two-storey rooftop pool with cabana service and sunset bar.",
      },
      {
        icon: "fitness_center",
        name: "24/7 Fitness Club",
        desc: "Precor equipment, personal trainers on request.",
      },
      {
        icon: "self_improvement",
        name: "Rooftop Yoga",
        desc: "Daily sunrise yoga above the Lekki coastline.",
      },
    ],
  },
  {
    title: "Culinary Experiences",
    items: [
      {
        icon: "restaurant",
        name: "Ọ̀run Rooftop",
        desc: "Contemporary West African tasting menu by Chef Adé.",
      },
      {
        icon: "local_bar",
        name: "The Gold Room Bar",
        desc: "Rare spirits, craft cocktails, live jazz nightly.",
      },
      { icon: "coffee", name: "Atrium Café", desc: "Artisan Lagos-roasted coffee & pastries." },
      {
        icon: "room_service",
        name: "In-Suite Dining",
        desc: "24-hour private dining, curated menus.",
      },
    ],
  },
  {
    title: "Business & Concierge",
    items: [
      { icon: "concierge", name: "24/7 Butler", desc: "A dedicated butler for every suite." },
      {
        icon: "handshake",
        name: "Executive Lounge",
        desc: "Private boardroom & business services.",
      },
      {
        icon: "local_parking",
        name: "Valet & Chauffeur",
        desc: "Airport transfers in our fleet of executive vehicles.",
      },
      {
        icon: "child_care",
        name: "Family Services",
        desc: "In-suite childcare & bespoke family experiences.",
      },
    ],
  },
];

export const Route = createFileRoute("/amenities")({
  head: () => ({
    meta: [
      { title: "Amenities | Skyline Suites Lagos" },
      {
        name: "description",
        content:
          "Discover the amenities of Skyline Suites — rooftop pool, Skyline Spa, Ọ̀run rooftop restaurant, 24/7 butler and more.",
      },
      { property: "og:title", content: "Amenities | Skyline Suites Lagos" },
      {
        property: "og:description",
        content: "Rooftop pool, spa, Michelin-grade dining and 24/7 butler.",
      },
    ],
  }),
  component: AmenitiesPage,
});

function AmenitiesPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNav transparent={false} />
      <div className="pt-32 pb-12 bg-surface-container-low border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop text-center">
          <Eyebrow>The Skyline Experience</Eyebrow>
          <h1 className="font-display text-5xl md:text-6xl text-primary mt-4">Amenities</h1>
          <p className="text-on-surface-variant mt-5 max-w-2xl mx-auto">
            An orchestra of considered details — designed to make every moment of your stay feel
            like a private ritual.
          </p>
        </div>
      </div>

      {GROUPS.map((g, gi) => (
        <Section key={g.title} className={gi % 2 === 1 ? "bg-surface-container-low" : ""}>
          <h2 className="font-display text-3xl md:text-4xl text-primary mb-10">{g.title}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {g.items.map((item, i) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="bg-white p-7 rounded-2xl luxury-shadow hover:-translate-y-1 transition-transform"
              >
                <div className="w-14 h-14 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center mb-5">
                  <Icon name={item.icon} size={26} />
                </div>
                <h3 className="font-display text-xl text-primary mb-2">{item.name}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </Section>
      ))}

      <SiteFooter />
    </div>
  );
}
