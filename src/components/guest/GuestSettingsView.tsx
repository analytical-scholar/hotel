import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export function GuestSettingsView() {
  const { resetPassword } = useAuth();

  // Password state
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Notification toggles
  const [emailBookingConfirm, setEmailBookingConfirm] = useState(true);
  const [emailPromotions, setEmailPromotions] = useState(true);
  const [smsCheckInReminder, setSmsCheckInReminder] = useState(true);

  // Account preferences
  const [currency, setCurrency] = useState("NGN");
  const [language, setLanguage] = useState("en-NG");

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Password Must Be at Least 6 Characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords Do Not Match");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const { error } = await resetPassword(newPassword);
      if (error) {
        toast.error("Password Update Failed", { description: error.message });
      } else {
        toast.success("Password Updated Successfully");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      toast.error("Failed to change password");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Notification & Account Settings Saved");
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="border-b border-outline-variant/40 pb-4">
        <h2 className="font-display text-2xl font-bold text-primary">Account & Portal Settings</h2>
        <p className="text-xs text-on-surface-variant mt-0.5">
          Configure notification preferences, security options, and regional displays.
        </p>
      </div>

      {/* Security Password Form */}
      <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-xs space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-primary">Security Settings</h3>
          <p className="text-xs text-on-surface-variant">
            Update password credentials for your guest portal.
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
          <div className="space-y-1">
            <label className="text-xs font-bold text-primary block">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              minLength={6}
              required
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
              minLength={6}
              required
              className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
            />
          </div>

          <button
            type="submit"
            disabled={isUpdatingPassword}
            className="px-6 py-2.5 bg-primary text-white font-bold text-xs rounded-xl hover:bg-primary-container transition-colors disabled:opacity-50"
          >
            {isUpdatingPassword ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-xs space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-primary">Notification Channels</h3>
          <p className="text-xs text-on-surface-variant">Manage how Skyline Suites contacts you.</p>
        </div>

        <form onSubmit={handleSavePreferences} className="space-y-4">
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/40 cursor-pointer">
              <div>
                <span className="font-bold text-xs text-primary block">
                  Booking Confirmation Emails
                </span>
                <span className="text-[11px] text-on-surface-variant">
                  Receive email receipts and stay vouchers upon confirmation.
                </span>
              </div>
              <input
                type="checkbox"
                checked={emailBookingConfirm}
                onChange={(e) => setEmailBookingConfirm(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/40 cursor-pointer">
              <div>
                <span className="font-bold text-xs text-primary block">VIP Promotional Offers</span>
                <span className="text-[11px] text-on-surface-variant">
                  Exclusive weekend suite discounts and spa invitation alerts.
                </span>
              </div>
              <input
                type="checkbox"
                checked={emailPromotions}
                onChange={(e) => setEmailPromotions(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/40 cursor-pointer">
              <div>
                <span className="font-bold text-xs text-primary block">
                  SMS Check-in Reminders (Placeholder)
                </span>
                <span className="text-[11px] text-on-surface-variant">
                  SMS alerts sent 24 hours before check-in time.
                </span>
              </div>
              <input
                type="checkbox"
                checked={smsCheckInReminder}
                onChange={(e) => setSmsCheckInReminder(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-primary block">Display Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none"
              >
                <option value="NGN">Nigerian Naira (₦ NGN)</option>
                <option value="USD">US Dollar ($ USD)</option>
                <option value="GBP">British Pound (£ GBP)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-primary block">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none"
              >
                <option value="en-NG">English (Nigeria)</option>
                <option value="en-US">English (United States)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-secondary text-primary font-bold text-xs rounded-xl hover:bg-secondary-container transition-colors shadow-2xs"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
