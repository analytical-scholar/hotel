import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SkylineLogo } from "@/components/site/SkylineLogo";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/integrations/supabase/types";
import { toast } from "sonner";

const HERO =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBEZ0XjTAKUYY7WPPaFJKA3W8ZuBGH9x0nqMKGxHwCbnYJIfQeQwovxOFhrDBEJl-nn9ftMcw6uzZimIvQmXATV7NR8mFvSXQO2LNXKMBnh-htgWkQxjjMDACX2CGuvcOwmSHIU7EK9INHhSVoc4bMV7QMlSTOoWzsjqmS_x-6-D0dtbEBrGH_o9U5xF6QhWzBpO_pl9Fx-XvLD7YOELdcrPq7FdKG76xnQuDCRe83VqhCnZAV7ZAJ7";

// Validation Schemas
const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Please enter a valid email address"),
  phoneNumber: z.string().min(7, "Please enter a valid phone number"),
  role: z.enum(["Guest", "Receptionist", "Super Admin"] as const),
  password: z.string().min(8, "Password must be at least 8 characters"),
  terms: z.literal(true, {
    errorMap: () => ({ message: "You must agree to the Terms & Privacy Policy" }),
  }),
});

const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;
type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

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
  const [forgotOpen, setForgotOpen] = useState(false);

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left: Form Area */}
      <div className="flex flex-col p-8 md:p-12 justify-between">
        <Link to="/" className="flex items-center gap-2.5 w-fit group">
          <div className="p-2 rounded-xl bg-primary/10 text-primary group-hover:bg-primary/15 transition-colors flex items-center justify-center shrink-0">
            <SkylineLogo className="h-8 w-8" />
          </div>
          <span className="font-display text-2xl font-semibold text-primary">
            Skyline<span className="text-secondary font-serif italic ml-0.5">Suites</span>
          </span>
        </Link>

        <div className="max-w-md w-full mx-auto py-10">
          <div className="flex gap-1 bg-surface-container-low p-1 rounded-full mb-8 w-fit mx-auto border border-outline-variant/40">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.1em] font-semibold transition-all ${
                  mode === m
                    ? "bg-primary text-white shadow-md"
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
              transition={{ duration: 0.2 }}
            >
              {mode === "login" ? (
                <LoginForm onForgotPassword={() => setForgotOpen(true)} />
              ) : (
                <RegisterForm onSuccess={() => setMode("login")} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="text-xs text-on-surface-variant text-center">
          © {new Date().getFullYear()} Skyline Suites Hotel & Resort. All rights reserved.
        </p>
      </div>

      {/* Right: Luxury Hero Image */}
      <div
        className="hidden lg:block relative bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-primary/50 via-primary/20 to-primary/80" />
        <div className="absolute bottom-14 left-14 right-14 text-white space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-secondary/20 border border-secondary/40 text-secondary-fixed text-[11px] uppercase tracking-widest font-semibold">
            Member Privileges
          </div>
          <h2 className="font-display text-4xl leading-tight">
            Seamless reservations, personalized luxury, and 24/7 dedicated concierge service.
          </h2>
          <p className="text-sm text-white/80 max-w-lg">
            Register to unlock complimentary ocean view room upgrades, flexible check-ins, and
            exclusive access to the Penthouse Lounge.
          </p>
        </div>
      </div>

      {/* Forgot Password Dialog */}
      {forgotOpen && <ForgotPasswordModal onClose={() => setForgotOpen(false)} />}
    </div>
  );
}

function LoginForm({ onForgotPassword }: { onForgotPassword: () => void }) {
  const { login, role } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    const { error } = await login(values.email, values.password);
    setLoading(false);

    if (error) {
      toast.error(error.message || "Invalid credentials. Please try again.");
    } else {
      toast.success("Welcome back to Skyline Suites!");
      // Redirect based on role
      const redirectPath: "/admin/dashboard" | "/reception/dashboard" | "/guest/dashboard" =
        role === "Super Admin"
          ? "/admin/dashboard"
          : role === "Receptionist"
            ? "/reception/dashboard"
            : "/guest/dashboard";
      navigate({ to: redirectPath });
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <h1 className="font-display text-3xl text-primary">Welcome Back</h1>
        <p className="text-on-surface-variant mt-1 text-sm">
          Sign in to manage your bookings and profile.
        </p>
      </div>

      <div>
        <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
          Email Address
        </label>
        <input
          type="email"
          placeholder="you@example.com"
          {...register("email")}
          className="mt-1.5 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary"
        />
        {errors.email && <p className="text-xs text-error mt-1">{errors.email.message}</p>}
      </div>

      <div>
        <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
          Password
        </label>
        <input
          type="password"
          placeholder="••••••••"
          {...register("password")}
          className="mt-1.5 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary"
        />
        {errors.password && <p className="text-xs text-error mt-1">{errors.password.message}</p>}
      </div>

      <div className="flex items-center justify-between text-xs pt-1">
        <label className="flex items-center gap-2 text-on-surface-variant cursor-pointer">
          <input type="checkbox" {...register("rememberMe")} className="accent-secondary rounded" />
          <span>Remember me</span>
        </label>
        <button
          type="button"
          onClick={onForgotPassword}
          className="text-secondary hover:underline font-medium"
        >
          Forgot password?
        </button>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary text-white py-3.5 rounded-md text-xs font-semibold uppercase tracking-[0.12em] hover:bg-primary-container transition-colors disabled:opacity-50 mt-2"
      >
        {loading ? "Signing In..." : "Sign In"}
      </button>

      {/* Quick Demo Credentials Assistant for Testing */}
      <div className="mt-6 p-3 bg-surface-container-low border border-outline-variant/60 rounded-lg text-xs space-y-2">
        <p className="font-semibold text-primary">Need a quick demo test account?</p>
        <p className="text-on-surface-variant/80 text-[11px]">
          Register a new account or test with any credentials. Select your role during registration!
        </p>
      </div>
    </form>
  );
}

function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const { register: registerAuth } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      role: "Guest",
      password: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setLoading(true);
    const { error } = await registerAuth({
      email: values.email,
      password: values.password,
      full_name: values.fullName,
      phone_number: values.phoneNumber,
      role: values.role as UserRole,
    });
    setLoading(false);

    if (error) {
      toast.error(error.message || "Registration failed. Please check your details.");
    } else {
      toast.success("Account created successfully! Welcome to Skyline Suites.");
      // Redirect based on selected role
      const redirectPath: "/admin/dashboard" | "/reception/dashboard" | "/guest/dashboard" =
        values.role === "Super Admin"
          ? "/admin/dashboard"
          : values.role === "Receptionist"
            ? "/reception/dashboard"
            : "/guest/dashboard";
      navigate({ to: redirectPath });
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <h1 className="font-display text-3xl text-primary">Create Your Account</h1>
        <p className="text-on-surface-variant mt-1 text-sm">
          Join Skyline Suites to access exclusive guest privileges.
        </p>
      </div>

      <div>
        <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
          Full Name
        </label>
        <input
          type="text"
          placeholder="e.g. Chief Amara Balogun"
          {...register("fullName")}
          className="mt-1.5 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary"
        />
        {errors.fullName && <p className="text-xs text-error mt-1">{errors.fullName.message}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
            Email Address
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            {...register("email")}
            className="mt-1.5 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary"
          />
          {errors.email && <p className="text-xs text-error mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
            Phone Number
          </label>
          <input
            type="tel"
            placeholder="+234 801 234 5678"
            {...register("phoneNumber")}
            className="mt-1.5 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary"
          />
          {errors.phoneNumber && (
            <p className="text-xs text-error mt-1">{errors.phoneNumber.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
          Account Role
        </label>
        <select
          {...register("role")}
          className="mt-1.5 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary font-medium"
        >
          <option value="Guest">Guest (Standard Hotel Guest)</option>
          <option value="Receptionist">Receptionist (Front Desk Staff)</option>
          <option value="Super Admin">Super Admin (Management)</option>
        </select>
        {errors.role && <p className="text-xs text-error mt-1">{errors.role.message}</p>}
      </div>

      <div>
        <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
          Password
        </label>
        <input
          type="password"
          placeholder="At least 8 characters"
          {...register("password")}
          className="mt-1.5 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary"
        />
        {errors.password && <p className="text-xs text-error mt-1">{errors.password.message}</p>}
      </div>

      <div>
        <label className="flex items-start gap-2.5 text-xs text-on-surface-variant cursor-pointer pt-1">
          <input
            type="checkbox"
            {...register("terms")}
            className="accent-secondary mt-0.5 rounded"
          />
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
        {errors.terms && <p className="text-xs text-error mt-1">{errors.terms.message}</p>}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary text-white py-3.5 rounded-md text-xs font-semibold uppercase tracking-[0.12em] hover:bg-primary-container transition-colors disabled:opacity-50 mt-2"
      >
        {loading ? "Creating Account..." : "Create Account"}
      </button>
    </form>
  );
}

function ForgotPasswordModal({ onClose }: { onClose: () => void }) {
  const { forgotPassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setLoading(true);
    const { error } = await forgotPassword(values.email);
    setLoading(false);

    if (error) {
      toast.error(error.message || "Failed to send reset link.");
    } else {
      setSent(true);
      toast.success("Password reset instructions sent to your email.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl border border-outline-variant max-w-md w-full p-6 shadow-2xl relative space-y-4"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-on-surface-variant hover:text-primary transition-colors"
        >
          ✕
        </button>

        <div>
          <h3 className="font-display text-2xl text-primary">Reset Password</h3>
          <p className="text-xs text-on-surface-variant mt-1">
            Enter your email address and we'll send you instructions to reset your password.
          </p>
        </div>

        {sent ? (
          <div className="bg-surface-container-low p-4 rounded-lg text-center space-y-3">
            <div className="w-10 h-10 bg-secondary/20 text-secondary rounded-full flex items-center justify-center mx-auto">
              ✓
            </div>
            <p className="text-xs font-semibold text-primary">Check Your Email Inbox</p>
            <p className="text-xs text-on-surface-variant">
              We have sent a reset link to your email address. Please follow the link to set a new
              password.
            </p>
            <button
              onClick={onClose}
              className="w-full bg-primary text-white py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider mt-2"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                {...register("email")}
                className="mt-1.5 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary"
              />
              {errors.email && <p className="text-xs text-error mt-1">{errors.email.message}</p>}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-outline-variant py-3 rounded-md text-xs font-semibold text-primary hover:bg-surface-container-low transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-primary text-white py-3 rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors disabled:opacity-50"
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
