import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon } from "@/components/site/Icon";
import { Section, Eyebrow } from "./index";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | Skyline Suites Lagos" },
      {
        name: "description",
        content:
          "Get in touch with the Skyline Suites reservations, concierge or events team in Lekki, Lagos.",
      },
      { property: "og:title", content: "Contact | Skyline Suites Lagos" },
      {
        property: "og:description",
        content: "Reservations, concierge and events at Skyline Suites Lagos.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <SiteNav transparent={false} />

      <div className="pt-32 pb-12 bg-surface-container-low border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop text-center">
          <Eyebrow>We're Here For You</Eyebrow>
          <h1 className="font-display text-5xl md:text-6xl text-primary mt-4">Contact</h1>
          <p className="text-on-surface-variant mt-5 max-w-2xl mx-auto">
            Our concierge team is available 24 hours a day. Send us a note or reach out directly —
            we'll respond within the hour.
          </p>
        </div>
      </div>

      <Section>
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            {[
              {
                icon: "location_on",
                title: "Visit Us",
                body: "12 Admiralty Way, Lekki Phase 1\nLagos, Nigeria",
              },
              {
                icon: "call",
                title: "Reservations",
                body: "+234 (0) 700 SKY LINE\n+234 (0) 812 345 6789",
              },
              {
                icon: "mail",
                title: "Email",
                body: "reservations@skylinesuites.ng\nconcierge@skylinesuites.ng",
              },
              {
                icon: "schedule",
                title: "Concierge Hours",
                body: "Available 24 hours a day\nReservations: 7:00 – 23:00 WAT",
              },
            ].map((c) => (
              <div key={c.title} className="flex gap-5 bg-white rounded-2xl luxury-shadow p-6">
                <div className="w-12 h-12 shrink-0 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <Icon name={c.icon} size={22} />
                </div>
                <div>
                  <h3 className="font-display text-lg text-primary">{c.title}</h3>
                  <p className="text-sm text-on-surface-variant mt-1 leading-relaxed whitespace-pre-line">
                    {c.body}
                  </p>
                </div>
              </div>
            ))}

            <div className="rounded-2xl overflow-hidden luxury-shadow aspect-[16/10]">
              <iframe
                title="Skyline Suites Map"
                className="w-full h-full"
                src="https://www.openstreetmap.org/export/embed.html?bbox=3.4550%2C6.4300%2C3.4800%2C6.4450&layer=mapnik&marker=6.4380%2C3.4670"
              />
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="bg-white rounded-2xl luxury-shadow p-8 md:p-10 h-fit"
          >
            <h2 className="font-display text-3xl text-primary mb-2">Send us a message</h2>
            <p className="text-sm text-on-surface-variant mb-8">We'll respond within the hour.</p>

            {sent ? (
              <div className="bg-secondary-container text-on-secondary-container rounded-xl p-6 text-center">
                <Icon name="check_circle" size={36} className="text-primary" />
                <p className="font-display text-xl text-primary mt-3">Thank you</p>
                <p className="text-sm mt-1">Our concierge team will be in touch shortly.</p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <Input label="First Name" required />
                  <Input label="Last Name" required />
                </div>
                <Input label="Email" type="email" required />
                <Input label="Phone" type="tel" />
                <div>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
                    Reason
                  </label>
                  <select className="mt-2 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3.5 text-sm focus:outline-none focus:border-secondary">
                    <option>Reservation Inquiry</option>
                    <option>Concierge Request</option>
                    <option>Events & Groups</option>
                    <option>Feedback</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
                    Message
                  </label>
                  <textarea
                    rows={5}
                    className="mt-2 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary resize-none"
                  />
                </div>
                <button className="w-full bg-primary text-white py-4 rounded-md text-sm font-semibold uppercase tracking-[0.1em] hover:bg-primary-container transition-colors">
                  Send Message
                </button>
              </div>
            )}
          </form>
        </div>
      </Section>

      <SiteFooter />
    </div>
  );
}

function Input({
  label,
  type = "text",
  required,
}: {
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
        {label}
        {required && <span className="text-secondary"> *</span>}
      </label>
      <input
        type={type}
        required={required}
        className="mt-2 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3.5 text-sm focus:outline-none focus:border-secondary"
      />
    </div>
  );
}
