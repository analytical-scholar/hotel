import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import logo from "@/assets/skyline-logo.png.asset.json";

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters long"),
    confirmPassword: z.string().min(8, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [{ title: "Reset Password | Skyline Suites" }, { name: "robots", content: "noindex" }],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setLoading(true);
    const { error } = await resetPassword(values.password);
    setLoading(false);

    if (error) {
      toast.error(error.message || "Failed to update password");
    } else {
      toast.success("Your password has been updated successfully");
      navigate({ to: "/auth" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center px-4 py-12">
      <div className="max-w-md w-full bg-surface-container-low border border-outline-variant rounded-xl p-8 shadow-xl space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-3 mb-4">
            <img
              src={logo.url}
              alt="Skyline Suites"
              className="h-12 w-12 object-contain rounded-full"
            />
            <span className="font-display text-2xl font-semibold text-primary">Skyline Suites</span>
          </Link>
          <h1 className="font-display text-3xl text-primary">Set New Password</h1>
          <p className="text-sm text-on-surface-variant mt-2">
            Enter your new password below to regain full access to your account.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
              New Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              {...register("password")}
              className="mt-1.5 w-full bg-white border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary"
            />
            {errors.password && (
              <p className="text-xs text-error mt-1">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
              Confirm Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              {...register("confirmPassword")}
              className="mt-1.5 w-full bg-white border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-error mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-3.5 rounded-md text-sm font-semibold uppercase tracking-[0.1em] hover:bg-primary-container transition-colors disabled:opacity-50"
          >
            {loading ? "Updating Password..." : "Update Password"}
          </button>
        </form>

        <div className="text-center">
          <Link to="/auth" className="text-xs text-secondary hover:underline">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
