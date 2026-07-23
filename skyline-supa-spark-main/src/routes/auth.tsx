import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import logo from "@/assets/skyline-logo.png.asset.json";
import { Icon } from "@/components/site/Icon";

const HERO =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBEZ0XjTAKUYY7WPPaFJKA3W8ZuBGH9x0nqMKGxHwCbnYJIfQeQwovxOFhrDBEJl-nn9ftMcw6uzZimIvQmXATV7NR8mFvSXQO2LNXKMBnh-htgWkQxjjMDACX2CGuvcOwmSHIU7EK9INHhSVoc4bMV7QMlSTOoWzsjqmS_x-6-D0dtbEBrGH_o9U5xF6QhWzBpO_pl9Fx-XvLD7YOELdcrPq7FdKG76xnQuDCRe83VqhCnZAV7ZAJ7";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In or Register | Skyline Suites" },
      {
        name: "description",
        content:
          "Sign in to your Skyline Suites account or create one to manage reservations and unlock member benefits.",
      },
      { property: "og:title", content: "Sign In | Skyline Suites" },
      { property: "og:description", content: "Access your Skyline Suites account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left: form */}
      <div className="flex flex-col p-8 md:p-14 justify-between">
        <Link to="/" className="flex items-center gap-3 w-fit">
          <img
            src={logo.url}
            alt="Skyline Suites"
            className="h-11 w-11 object-contain rounded-full"
          />
          <span className="font-display text-xl font-semibold text-primary">Skyline Suites</span>
        </Link>

        <div className="max-w-md w-full mx-auto py-16">
          <div className="flex gap-1 bg-surface-container-low p-1 rounded-full mb-10 w-fit mx-auto">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.1em] font-semibold transition-all ${
                  mode === m
                    ? "bg-primary text-white"
                    : "text-on-surface-variant hover:text-primary"
                }`}
              >
                {m === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              {mode === "login" ? <LoginForm /> : <RegisterForm />}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="text-xs text-on-surface-variant text-center">
          © {new Date().getFullYear()} Skyline Suites. All rights reserved.
        </p>
      </div>

      {/* Right: image */}
      <div
        className="hidden lg:block relative bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-primary/40 via-primary/10 to-primary/70" />
        <div className="absolute bottom-14 left-14 right-14 text-white">
          <p className="uppercase tracking-[0.15em] text-secondary-fixed-dim text-xs font-semibold">
            Members receive
          </p>
          <h2 className="font-display text-4xl mt-3 leading-tight">
            Room upgrades, late check-outs and a welcome cocktail on arrival.
          </h2>
        </div>
      </div>
    </div>
  );
}

function LoginForm() {
  return (
    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
      <div>
        <h1 className="font-display text-4xl text-primary">Welcome back.</h1>
        <p className="text-on-surface-variant mt-2 text-sm">Sign in to manage your reservations.</p>
      </div>

      <Field label="Email" type="email" placeholder="you@example.com" />
      <Field label="Password" type="password" placeholder="••••••••" />

      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-on-surface-variant">
          <input type="checkbox" className="accent-secondary" /> Remember me
        </label>
        <a href="#" className="text-secondary hover:underline">
          Forgot password?
        </a>
      </div>

      <button className="w-full bg-primary text-white py-3.5 rounded-md text-sm font-semibold uppercase tracking-[0.1em] hover:bg-primary-container transition-colors">
        Sign In
      </button>

      <Divider />

      <SocialButtons />
    </form>
  );
}

function RegisterForm() {
  return (
    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
      <div>
        <h1 className="font-display text-4xl text-primary">Create your account.</h1>
        <p className="text-on-surface-variant mt-2 text-sm">Unlock exclusive rates and benefits.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="First Name" placeholder="Amara" />
        <Field label="Last Name" placeholder="Balogun" />
      </div>
      <Field label="Email" type="email" placeholder="you@example.com" />
      <Field label="Password" type="password" placeholder="At least 8 characters" />

      <label className="flex items-start gap-2 text-xs text-on-surface-variant">
        <input type="checkbox" className="accent-secondary mt-0.5" />
        <span>
          I agree to the{" "}
          <a href="#" className="text-secondary hover:underline">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="text-secondary hover:underline">
            Privacy Policy
          </a>
          .
        </span>
      </label>

      <button className="w-full bg-primary text-white py-3.5 rounded-md text-sm font-semibold uppercase tracking-[0.1em] hover:bg-primary-container transition-colors">
        Create Account
      </button>

      <Divider />
      <SocialButtons />
    </form>
  );
}

function Field({
  label,
  ...rest
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
        {label}
      </label>
      <input
        {...rest}
        className="mt-2 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3.5 text-sm focus:outline-none focus:border-secondary"
      />
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-4 text-xs text-on-surface-variant/70 uppercase tracking-[0.15em]">
      <span className="flex-1 h-px bg-outline-variant" />
      or
      <span className="flex-1 h-px bg-outline-variant" />
    </div>
  );
}

function SocialButtons() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        className="flex items-center justify-center gap-2 border border-outline-variant py-3 rounded-md text-sm font-semibold text-primary hover:bg-surface-container-low transition-colors"
      >
        <Icon name="mail" size={18} /> Google
      </button>
      <button
        type="button"
        className="flex items-center justify-center gap-2 border border-outline-variant py-3 rounded-md text-sm font-semibold text-primary hover:bg-surface-container-low transition-colors"
      >
        <Icon name="apple" size={18} /> Apple
      </button>
    </div>
  );
}
