import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Icon } from "@/components/site/Icon";
import { Section, Eyebrow } from "./index";

const ABOUT_HERO =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBVJoyV9XYGFBJQrze5TWuaY67MGywEyVvvn9MbJPkQKLX-A2bWzHFkV79ucGu8oN0Xo-IrKs1TEptlbkI7vQKha01mxZcEvEH-0rZIbMKl9l9sJPvr-3h1xfPXKyiIfmXMOsgx2sI7sxP3pgIEOftKSum9LoEJToJkABDEGdY1WH5PEX0rVeQV_uy2S50jnkpVswUPbnQNxE00tn6MWgYJs3ipkO4iL0Hkl1iCRXCkDDa5XTQ3zrNY";

const VALUES = [
  {
    icon: "diamond",
    title: "Uncompromising Quality",
    body: "From linens to lighting, we select only the very best.",
  },
  {
    icon: "favorite",
    title: "Warm Nigerian Hospitality",
    body: "Service that is personal, intuitive and never scripted.",
  },
  {
    icon: "eco",
    title: "Considered Sustainability",
    body: "Locally sourced materials and responsible operations.",
  },
  {
    icon: "public",
    title: "A Sense of Place",
    body: "A Lagos hotel that feels distinctly of Lagos.",
  },
];

const TEAM = [
  {
    name: "Chidi Okafor",
    role: "General Manager",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAiwuIeH9GaOsFTXaeOTSA6UAqe4prwxb2FdWQwHW6cFqSAOfLwlF0Hzy5PbLYjLzY-yQzHVBHKvxE0e-JXwqoy5DAKZP99gwoQPjrbtj0GS4uPXpb6bYtRe8dl3Fp5NNlBcTHcMv2QPtjxhx4XiVsHfEHxXd_zzP7iVLPWSHHUOJx2S25xVBypDkJgBcbY3G9NKemn1MvKmHjcO_ykJZW9wsBRHkQVMBSGnnyw9WsARP-ETfWEmS4W",
  },
  {
    name: "Amara Balogun",
    role: "Executive Chef, Ọ̀run",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBUFyKe1nnCsdY1FUn_ImxAWK--_l1Fkbv2sSj1AWmwlqmoDvBOFOD1sMTC-KY7YGiMuJ1AVBHVSjBmv2Rq_ZWH0YW1EJEZ-A3aefo2NoWk-YW6l73KDgw13v0j5vRp8LMeb7C_QDh5b93qbYCwAgqTsG5FKGGP8x9M4z0kr6cUELsWc4mghfwuIiHu6VrjP7HcExGJU8Lop9wIVfW9jm3xzz4wgJlrQb-a-oW-nlrjbAeavdcrf3ov",
  },
  {
    name: "Kelechi Adewale",
    role: "Director of Guest Experience",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCk0iBUeUgeHelZ7lHKrZDrHc8oTX1c62ClCEQOR3q_pI_gBXAOD8mB35urwrIL1YsxNRPmvTgU9GxrEQPd7-6h27iDBnu2s8ur5wcHfQoUq_-p8ZpNAy0i6uSY2LHDMe8DPk9EDdrIVDPfcqO_dLmJUBUv23dHfNCJHXG_-VJoNGGdw8YyxSlEeUyE-hf4ncwzaLIn3LFOUD75Xt6cIYSlgnc4vZ07eLmZ7lg22RIepFoCyYcpTfxD",
  },
];

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us | Skyline Suites Lagos" },
      {
        name: "description",
        content:
          "Our story, mission and the people behind Skyline Suites — a modern icon of Nigerian hospitality in Lekki, Lagos.",
      },
      { property: "og:title", content: "About Skyline Suites Lagos" },
      {
        property: "og:description",
        content: "The story of a modern icon of Nigerian hospitality.",
      },
      { property: "og:image", content: ABOUT_HERO },
      { name: "twitter:image", content: ABOUT_HERO },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNav transparent={false} />

      <div className="pt-32 pb-12 bg-surface-container-low border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop text-center">
          <Eyebrow>Our Story</Eyebrow>
          <h1 className="font-display text-5xl md:text-6xl text-primary mt-4">
            A modern icon of Lagos.
          </h1>
        </div>
      </div>

      <Section>
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="aspect-[4/5] overflow-hidden rounded-2xl luxury-shadow-lg"
          >
            <img
              src={ABOUT_HERO}
              alt="The Skyline Suites building"
              className="w-full h-full object-cover"
            />
          </motion.div>
          <div>
            <Eyebrow>Est. 2018</Eyebrow>
            <h2 className="font-display text-4xl text-primary mt-4 leading-tight">
              Born of Lagos, built for the world.
            </h2>
            <p className="text-on-surface-variant mt-6 leading-relaxed">
              Skyline Suites opened in 2018 with a singular vision: to bring a truly world-class
              hotel to Lekki without borrowing the language of any other city. Our architects,
              artisans, chefs, and stylists are Nigerian — our references are Nigerian — and our
              standard is unmistakably international.
            </p>
            <p className="text-on-surface-variant mt-4 leading-relaxed">
              Seven years on, we host heads of state, artists, executives and honeymooners with the
              same quiet care. A stay at Skyline is meant to feel not like a hotel, but like the
              most elegant apartment you'll ever borrow.
            </p>
          </div>
        </div>
      </Section>

      <Section className="bg-primary text-white">
        <div className="grid md:grid-cols-2 gap-16">
          <div>
            <p className="uppercase tracking-[0.15em] text-secondary-fixed-dim text-xs font-semibold">
              Our Mission
            </p>
            <h3 className="font-display text-3xl mt-4">
              To be Africa's most distinctively considered hotel.
            </h3>
          </div>
          <p className="text-white/80 leading-relaxed self-center">
            We measure success not in stars, but in the guest who returns — again and again —
            because no other property feels quite like ours. Everything we do, from the ceramics on
            your nightstand to the timing of turndown, exists to make that return inevitable.
          </p>
        </div>
      </Section>

      <Section>
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Eyebrow>Our Values</Eyebrow>
          <h2 className="font-display text-4xl md:text-5xl text-primary mt-4">
            What we stand for.
          </h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {VALUES.map((v, i) => (
            <motion.div
              key={v.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="bg-white p-7 rounded-2xl luxury-shadow"
            >
              <div className="w-14 h-14 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center mb-5">
                <Icon name={v.icon} size={26} />
              </div>
              <h3 className="font-display text-xl text-primary mb-2">{v.title}</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">{v.body}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section className="bg-surface-container-low">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Eyebrow>Leadership</Eyebrow>
          <h2 className="font-display text-4xl md:text-5xl text-primary mt-4">
            The people behind Skyline.
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {TEAM.map((t) => (
            <div key={t.name} className="text-center">
              <div className="aspect-square overflow-hidden rounded-2xl luxury-shadow mb-5">
                <img src={t.img} alt={t.name} className="w-full h-full object-cover" />
              </div>
              <h3 className="font-display text-xl text-primary">{t.name}</h3>
              <p className="text-xs uppercase tracking-[0.1em] text-secondary mt-1">{t.role}</p>
            </div>
          ))}
        </div>
      </Section>

      <SiteFooter />
    </div>
  );
}
