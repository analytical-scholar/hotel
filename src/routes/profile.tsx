import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { toast } from "sonner";

const profileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phoneNumber: z.string().min(5, "Please enter a valid phone number"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My Profile & Account | Skyline Suites" },
      {
        name: "description",
        content:
          "View and manage your Skyline Suites account profile, contact details, and preferences.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-background">
        <SiteNav transparent={false} />

        <main className="flex-1 max-w-[1000px] w-full mx-auto px-margin-mobile md:px-margin-desktop pt-28 pb-16">
          <ProfileContent />
        </main>

        <SiteFooter />
      </div>
    </ProtectedRoute>
  );
}

function ProfileContent() {
  const { user, profile, role, updateProfile, uploadAvatar } = useAuth();
  const [updating, setUpdating] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: {
      fullName: profile?.full_name || "",
      phoneNumber: profile?.phone_number || "",
    },
  });

  const onSubmit = async (values: ProfileFormValues) => {
    setUpdating(true);
    const { error } = await updateProfile({
      full_name: values.fullName,
      phone_number: values.phoneNumber,
    });
    setUpdating(false);

    if (error) {
      toast.error(error.message || "Failed to update profile");
    } else {
      toast.success("Profile details updated successfully");
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Avatar image must be under 5MB");
      return;
    }

    setUploadingAvatar(true);
    const { url, error } = await uploadAvatar(file);
    setUploadingAvatar(false);

    if (error) {
      toast.error("Failed to upload avatar image: " + error.message);
    } else if (url) {
      toast.success("Profile picture updated successfully!");
    }
  };

  const getRoleBadgeStyle = () => {
    switch (role) {
      case "Super Admin":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "Receptionist":
        return "bg-teal-100 text-teal-800 border-teal-200";
      default:
        return "bg-amber-100 text-amber-900 border-amber-200";
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-outline-variant/40 pb-6">
        <h1 className="font-display text-3xl md:text-4xl text-primary font-semibold">
          Account Profile
        </h1>
        <p className="text-on-surface-variant text-sm mt-1">
          Manage your personal information, profile photo, and security details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Avatar & Role Summary Card */}
        <div className="bg-surface-container-low border border-outline-variant/60 rounded-2xl p-6 flex flex-col items-center text-center space-y-5">
          <div className="relative group">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name || "Profile Avatar"}
                className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-md"
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-primary text-secondary font-display font-bold text-4xl flex items-center justify-center border-4 border-white shadow-md">
                {(profile?.full_name || user?.email || "U").substring(0, 1).toUpperCase()}
              </div>
            )}

            <label
              htmlFor="avatar-upload"
              className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-semibold cursor-pointer transition-opacity"
            >
              {uploadingAvatar ? "Uploading..." : "Change Photo"}
            </label>
            <input
              id="avatar-upload"
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              disabled={uploadingAvatar}
              className="hidden"
            />
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold text-primary">
              {profile?.full_name || "Valued Guest"}
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">{user?.email}</p>
          </div>

          {/* Role Badge */}
          <div className="w-full pt-2 border-t border-outline-variant/40">
            <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold block mb-1.5">
              Assigned Role
            </span>
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${getRoleBadgeStyle()}`}
            >
              {role}
            </span>
          </div>

          {/* Account Metadata */}
          <div className="w-full text-left text-xs space-y-2 pt-2 border-t border-outline-variant/40">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Member Since:</span>
              <span className="font-semibold text-primary">
                {profile?.created_at
                  ? new Date(profile.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric",
                    })
                  : "Recent"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Storage Bucket:</span>
              <span className="font-mono text-[11px] text-secondary">profile-images</span>
            </div>
          </div>
        </div>

        {/* Right Column: Edit Profile Form */}
        <div className="lg:col-span-2 bg-white border border-outline-variant/60 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <div>
            <h3 className="font-display text-2xl text-primary">Personal Details</h3>
            <p className="text-xs text-on-surface-variant mt-1">
              Update your contact information used for room bookings and hotel communications.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
                Email Address (Read Only)
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="mt-1.5 w-full bg-surface-container-low border border-outline-variant/40 rounded-md px-4 py-3 text-sm text-on-surface-variant cursor-not-allowed font-mono text-xs"
              />
              <p className="text-[11px] text-on-surface-variant/70 mt-1">
                Your email is linked to your Supabase Auth credentials.
              </p>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Chief Amara Balogun"
                {...register("fullName")}
                className="mt-1.5 w-full bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 text-sm focus:outline-none focus:border-secondary"
              />
              {errors.fullName && (
                <p className="text-xs text-error mt-1">{errors.fullName.message}</p>
              )}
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

            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-primary font-semibold">
                System Role
              </label>
              <input
                type="text"
                value={role}
                disabled
                className="mt-1.5 w-full bg-surface-container-low border border-outline-variant/40 rounded-md px-4 py-3 text-sm text-on-surface-variant cursor-not-allowed font-semibold"
              />
              <p className="text-[11px] text-on-surface-variant/70 mt-1">
                Role is managed by system administrators in Supabase DB profiles.
              </p>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={updating || !isDirty}
                className="bg-primary text-white px-8 py-3.5 rounded-md text-xs font-semibold uppercase tracking-[0.12em] hover:bg-primary-container transition-colors disabled:opacity-50"
              >
                {updating ? "Saving Changes..." : "Save Profile Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
