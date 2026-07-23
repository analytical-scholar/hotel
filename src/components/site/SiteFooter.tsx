import { Link } from "@tanstack/react-router";
import { SkylineLogo } from "@/components/site/SkylineLogo";

export function SiteFooter() {
  return (
    <footer className="bg-surface-container-highest">
      <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop py-section grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <SkylineLogo className="h-8 w-8" />
            </div>
            <span className="font-display text-xl font-semibold text-primary">
              Skyline<span className="text-secondary font-serif italic ml-0.5">Suites</span>
            </span>
          </div>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Elevating hospitality in Lagos since 2018. A sanctuary designed for the modern elite,
            perched above the Lekki coastline.
          </p>
          <div className="flex gap-3 text-primary">
            <a
              href="#"
              aria-label="Instagram"
              className="w-9 h-9 rounded-full border border-outline-variant flex items-center justify-center hover:bg-secondary hover:text-white hover:border-transparent transition-all"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="Twitter"
              className="w-9 h-9 rounded-full border border-outline-variant flex items-center justify-center hover:bg-secondary hover:text-white hover:border-transparent transition-all"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22 5.8c-.7.3-1.5.5-2.4.6.9-.5 1.5-1.3 1.8-2.3-.8.5-1.7.8-2.6 1a4.1 4.1 0 0 0-7 3.7C8.3 8.7 5 7 3 4.4c-1.3 2.2-.7 5.1 1.4 6.5-.7 0-1.3-.2-1.9-.5v.1c0 2.3 1.7 4.3 3.9 4.7-.6.2-1.3.2-1.9.1a4.1 4.1 0 0 0 3.8 2.9A8.3 8.3 0 0 1 2 19.9a11.8 11.8 0 0 0 6.3 1.9c7.6 0 11.7-6.3 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.1z" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="LinkedIn"
              className="w-9 h-9 rounded-full border border-outline-variant flex items-center justify-center hover:bg-secondary hover:text-white hover:border-transparent transition-all"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7s-1.3.6-1.5 1.2c-.1.2-.1.5-.1.7v4H10s0-7 0-8.6h2.7v1.2c.4-.6 1-1.4 2.5-1.4 1.8 0 3.2 1.2 3.2 3.7v5z" />
              </svg>
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-primary mb-5 font-body">
            Explore
          </h4>
          <ul className="space-y-3 text-sm text-on-surface-variant">
            <li>
              <Link to="/rooms" className="hover:text-primary transition-colors">
                Featured Suites
              </Link>
            </li>
            <li>
              <Link to="/amenities" className="hover:text-primary transition-colors">
                Luxury Amenities
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-primary transition-colors">
                Our Story
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="hover:text-primary transition-colors">
                Gallery
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-primary mb-5 font-body">
            Support
          </h4>
          <ul className="space-y-3 text-sm text-on-surface-variant">
            <li>
              <Link to="/contact" className="hover:text-primary transition-colors">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/reviews" className="hover:text-primary transition-colors">
                Guest Reviews
              </Link>
            </li>
            <li>
              <a className="hover:text-primary transition-colors" href="#">
                Privacy Policy
              </a>
            </li>
            <li>
              <a className="hover:text-primary transition-colors" href="#">
                Terms of Service
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-primary mb-5 font-body">
            Newsletter
          </h4>
          <p className="text-xs text-on-surface-variant mb-4 leading-relaxed">
            Receive exclusive offers and seasonal updates.
          </p>
          <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              required
              placeholder="Your email"
              className="flex-1 bg-white border border-outline-variant rounded-md px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-secondary"
            />
            <button
              className="bg-secondary text-white rounded-md px-4 hover:bg-secondary/90 transition-colors"
              aria-label="Subscribe"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop pb-8 pt-4 border-t border-outline-variant/40 flex flex-col md:flex-row justify-between gap-3 text-xs text-on-surface-variant/80">
        <p>© {new Date().getFullYear()} Skyline Suites Lagos. All rights reserved.</p>
        <div className="flex gap-6">
          <span>Made in Lagos</span>
          <span>Sustainability Commitment</span>
        </div>
      </div>
    </footer>
  );
}
