import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SkylineLogo } from "@/components/site/SkylineLogo";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const BASE_NAV = [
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
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  const { user, profile, role, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    setUserDropdownOpen(false);
    setOpen(false);
    await logout();
    toast.success("Successfully logged out");
    navigate({ to: "/" });
  };

  const getDashboardPath = (): "/admin/dashboard" | "/reception/dashboard" | "/guest/dashboard" => {
    switch (role) {
      case "Super Admin":
        return "/admin/dashboard";
      case "Receptionist":
        return "/reception/dashboard";
      default:
        return "/guest/dashboard";
    }
  };

  const getDashboardLabel = () => {
    switch (role) {
      case "Super Admin":
        return "Admin Dashboard";
      case "Receptionist":
        return "Reception Dashboard";
      default:
        return "Guest Dashboard";
    }
  };

  const solid = !transparent || scrolled;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        solid
          ? "bg-white/95 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.05)] border-b border-outline-variant/30"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-[1200px] mx-auto flex items-center justify-between px-margin-mobile md:px-margin-desktop py-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div
            className={`p-1.5 rounded-xl transition-all flex items-center justify-center shrink-0 ${
              solid
                ? "bg-primary/5 group-hover:bg-primary/10 text-primary"
                : "bg-white/10 text-white"
            }`}
          >
            <SkylineLogo className="h-8 w-8" />
          </div>
          <span
            className={`hidden sm:block font-display text-2xl font-semibold tracking-tight transition-colors ${
              solid ? "text-primary" : "text-white"
            }`}
          >
            Skyline<span className="text-secondary font-serif italic ml-0.5">Suites</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden lg:flex items-center gap-7">
          {BASE_NAV.map((item) => {
            const active = pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors ${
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

          {user && (
            <Link
              to={getDashboardPath()}
              className={`text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                pathname.startsWith(getDashboardPath())
                  ? "text-secondary border-b-2 border-secondary pb-1"
                  : solid
                    ? "text-primary hover:text-secondary"
                    : "text-white/90 hover:text-secondary-fixed"
              }`}
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* Right Section / Auth Controls */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen((v) => !v)}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-full border transition-all ${
                  solid
                    ? "border-outline-variant/60 bg-surface-container-low/80 hover:bg-surface-container-low text-primary"
                    : "border-white/30 bg-black/20 backdrop-blur-sm text-white hover:bg-black/30"
                }`}
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name || "User Avatar"}
                    className="w-7 h-7 rounded-full object-cover border border-secondary"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-secondary text-primary font-bold text-xs flex items-center justify-center">
                    {(profile?.full_name || user.email || "U").substring(0, 1).toUpperCase()}
                  </div>
                )}
                <span className="text-xs font-medium max-w-[100px] truncate hidden md:inline">
                  {profile?.full_name || user.email?.split("@")[0]}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider hidden sm:inline ${
                    role === "Super Admin"
                      ? "bg-purple-100 text-purple-800"
                      : role === "Receptionist"
                        ? "bg-teal-100 text-teal-800"
                        : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {role}
                </span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform ${userDropdownOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* User Dropdown */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-outline-variant/50 py-2 text-primary z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-3 border-b border-outline-variant/30">
                    <p className="text-xs font-semibold truncate text-primary">
                      {profile?.full_name || "Valued Guest"}
                    </p>
                    <p className="text-[11px] text-on-surface-variant/80 truncate mt-0.5">
                      {user.email}
                    </p>
                    <span
                      className={`inline-block mt-1.5 text-[10px] px-2 py-0.5 rounded-md font-semibold uppercase tracking-wider ${
                        role === "Super Admin"
                          ? "bg-purple-100 text-purple-800"
                          : role === "Receptionist"
                            ? "bg-teal-100 text-teal-800"
                            : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      Role: {role}
                    </span>
                  </div>

                  <div className="py-1">
                    <Link
                      to={getDashboardPath()}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-medium hover:bg-surface-container-low transition-colors"
                    >
                      <svg
                        className="w-4 h-4 text-secondary"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                        />
                      </svg>
                      {getDashboardLabel()}
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-medium hover:bg-surface-container-low transition-colors"
                    >
                      <svg
                        className="w-4 h-4 text-secondary"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      My Profile & Account
                    </Link>
                  </div>

                  <div className="border-t border-outline-variant/30 pt-1 mt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-error hover:bg-error/5 transition-colors text-left"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/auth"
                className={`text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors px-3 py-2 ${
                  solid
                    ? "text-primary hover:text-secondary"
                    : "text-white/90 hover:text-secondary-fixed"
                }`}
              >
                Sign In
              </Link>
            </div>
          )}

          <Link
            to="/rooms"
            className="bg-secondary-container text-on-secondary-container px-4 md:px-5 py-2.5 rounded-md text-[12px] font-semibold uppercase tracking-[0.08em] hover:scale-[0.97] transition-transform luxury-shadow"
          >
            Book Now
          </Link>

          {/* Mobile Hamburger Button */}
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

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden border-t border-outline-variant/40 bg-white shadow-xl animate-in fade-in duration-200">
          <div className="px-margin-mobile py-5 flex flex-col gap-3">
            {BASE_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="text-xs font-semibold uppercase tracking-[0.08em] text-primary hover:text-secondary py-1"
              >
                {item.label}
              </Link>
            ))}

            {user ? (
              <>
                <hr className="my-1 border-outline-variant/30" />
                <div className="text-xs text-on-surface-variant font-medium">
                  Logged in as{" "}
                  <span className="font-semibold text-primary">
                    {profile?.full_name || user.email}
                  </span>{" "}
                  ({role})
                </div>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setOpen(false)}
                  className="text-xs font-semibold uppercase tracking-[0.08em] text-secondary py-1"
                >
                  {getDashboardLabel()}
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className="text-xs font-semibold uppercase tracking-[0.08em] text-primary py-1"
                >
                  My Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-xs font-semibold uppercase tracking-[0.08em] text-error text-left py-1"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <hr className="my-1 border-outline-variant/30" />
                <Link
                  to="/auth"
                  onClick={() => setOpen(false)}
                  className="text-xs font-semibold uppercase tracking-[0.08em] text-primary hover:text-secondary py-1"
                >
                  Sign In / Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
