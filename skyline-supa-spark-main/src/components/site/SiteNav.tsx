import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import logo from "@/assets/skyline-logo.png.asset.json";

const NAV = [
  { to: "/rooms", label: "Rooms" },
  { to: "/gallery", label: "Gallery" },
  { to: "/amenities", label: "Amenities" },
  { to: "/about", label: "About" },
  { to: "/reviews", label: "Reviews" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteNav({ transparent = true }: { transparent?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = !transparent || scrolled;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        solid
          ? "bg-white/95 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.05)]"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-[1200px] mx-auto flex items-center justify-between px-margin-mobile md:px-margin-desktop py-4">
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src={logo.url}
            alt="Skyline Suites"
            className="h-11 w-11 object-contain rounded-full"
          />
          <span
            className={`hidden sm:block font-display text-2xl font-semibold tracking-tight transition-colors ${
              solid ? "text-primary" : "text-white"
            }`}
          >
            Skyline Suites
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-9">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                  active
                    ? "text-secondary border-b-2 border-secondary pb-1"
                    : solid
                      ? "text-primary hover:text-secondary"
                      : "text-white/90 hover:text-secondary-fixed"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/auth"
            className={`hidden md:inline text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors ${
              solid
                ? "text-primary hover:text-secondary"
                : "text-white/90 hover:text-secondary-fixed"
            }`}
          >
            Login
          </Link>
          <Link
            to="/rooms"
            className="bg-secondary-container text-on-secondary-container px-5 md:px-6 py-3 rounded-md text-[13px] font-semibold uppercase tracking-[0.08em] hover:scale-[0.97] transition-transform luxury-shadow"
          >
            Book Now
          </Link>
          <button
            aria-label="Menu"
            className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md ${
              solid ? "text-primary" : "text-white"
            }`}
            onClick={() => setOpen((v) => !v)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div className="lg:hidden border-t border-outline-variant/40 bg-white">
          <div className="px-margin-mobile py-4 flex flex-col gap-4">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="text-sm font-semibold uppercase tracking-[0.08em] text-primary"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/auth"
              onClick={() => setOpen(false)}
              className="text-sm font-semibold uppercase tracking-[0.08em] text-primary"
            >
              Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
