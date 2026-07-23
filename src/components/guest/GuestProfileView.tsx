import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export function GuestProfileView() {
  const { profile, user, role, updateProfile, uploadAvatar, resetPassword } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phoneNumber, setPhoneNumber] = useState(profile?.phone_number || "");
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      const { error } = await updateProfile({
        full_name: fullName,
        phone_number: phoneNumber,
      });

      if (error) {
        toast.error("Profile Update Failed", { description: error.message });
      } else {
        toast.success("Profile Details Updated!", {
          description: "Your guest account information was saved.",
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast.error("Network Error", { description: msg });
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File Too Large", { description: "Profile image must be under 5MB." });
      return;
    }

    setIsUploadingAvatar(true);
    toast.loading("Uploading profile picture...", { id: "avatar-toast" });

    try {
      const { url, error } = await uploadAvatar(file);
      if (error || !url) {
        toast.error("Avatar Upload Failed", { id: "avatar-toast", description: error?.message });
      } else {
        toast.success("Profile Picture Uploaded!", { id: "avatar-toast" });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      toast.error("Avatar Error", { id: "avatar-toast", description: msg });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error("Password Too Short", { description: "Minimum 6 characters required." });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords Do Not Match", { description: "Please check password confirmation." });
      return;
    }

    setIsChangingPassword(true);
    try {
      const { error } = await resetPassword(newPassword);
      if (error) {
        toast.error("Password Reset Failed", { description: error.message });
      } else {
        toast.success("Password Changed Successfully!", {
          description: "Use your new password for future logins.",
        });
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error changing password";
      toast.error("Password Change Failed", { description: msg });
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="border-b border-outline-variant/40 pb-4">
        <h2 className="font-display text-2xl font-bold text-primary">Guest Profile Settings</h2>
        <p className="text-xs text-on-surface-variant mt-0.5">
          Manage your personal details, profile image, and security password.
        </p>
      </div>

      {/* Profile Picture & Details Section */}
      <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-xs space-y-6">
        <div className="flex items-center gap-6">
          <div className="relative group">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name || "Guest Avatar"}
                className="w-20 h-20 rounded-full object-cover border-2 border-secondary shadow-md"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-primary text-white font-display font-bold text-3xl flex items-center justify-center border-2 border-secondary shadow-md">
                {(fullName || "G").charAt(0).toUpperCase()}
              </div>
            )}

            <label className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-bold cursor-pointer">
              {isUploadingAvatar ? "Uploading..." : "Change Photo"}
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                disabled={isUploadingAvatar}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-primary">
              {profile?.full_name || "Valued Guest"}
            </h3>
            <p className="text-xs text-on-surface-variant">{user?.email}</p>
            <span className="inline-block px-2.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-[10px] font-bold uppercase tracking-wider mt-1.5">
              Role: {role}
            </span>
          </div>
        </div>

        <form
          onSubmit={handleProfileSubmit}
          className="space-y-4 pt-2 border-t border-outline-variant/30"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-primary block">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-primary block">Phone Number</label>
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+234 800 000 0000"
                className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-on-surface-variant block">
                Email Address (Read-Only)
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-on-surface-variant cursor-not-allowed"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-on-surface-variant block">
                Account Role (Read-Only)
              </label>
              <input
                type="text"
                value={role}
                disabled
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-on-surface-variant cursor-not-allowed font-semibold"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="px-6 py-2.5 bg-primary text-white font-bold text-xs rounded-xl hover:bg-primary-container transition-colors shadow-sm disabled:opacity-50"
            >
              {isUpdatingProfile ? "Saving..." : "Save Profile Changes"}
            </button>
          </div>
        </form>
      </div>

      {/* Security & Password Section */}
      <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-xs space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-primary">Security & Password</h3>
          <p className="text-xs text-on-surface-variant">Update your account login password.</p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
          <div className="space-y-1">
            <label className="text-xs font-bold text-primary block">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-primary block">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
            />
          </div>

          <button
            type="submit"
            disabled={isChangingPassword}
            className="px-6 py-2.5 bg-secondary text-primary font-bold text-xs rounded-xl hover:bg-secondary-container transition-colors shadow-2xs disabled:opacity-50"
          >
            {isChangingPassword ? "Updating Password..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
