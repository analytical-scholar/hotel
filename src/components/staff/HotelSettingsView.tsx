import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { getHotelSettings, saveHotelSettings, HotelSettings } from "@/services/adminService";

export function HotelSettingsView() {
  const { profile } = useAuth();
  const [settings, setSettings] = useState<HotelSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loaded = getHotelSettings();
    setSettings(loaded);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setIsSaving(true);
    try {
      saveHotelSettings(settings, profile?.full_name || "Super Admin");
      toast.success("Hotel Configuration & Policy settings updated successfully!");
    } catch (err) {
      toast.error((err as Error).message || "Failed to save hotel settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return null;

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="border-b border-outline-variant/40 pb-4">
        <h2 className="font-display text-2xl font-semibold text-primary">
          Hotel Executive & Gateway Settings
        </h2>
        <p className="text-xs text-on-surface-variant mt-0.5">
          Configure general hotel parameters, bank transfer details for guests, tax rates, and
          booking policies.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Section 1: Hotel General Details */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-2xs space-y-4">
          <h3 className="font-display text-lg font-semibold text-primary border-b border-outline-variant/30 pb-2">
            🏨 Brand & Contact Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-primary font-semibold mb-1">Hotel Brand Name *</label>
              <input
                type="text"
                required
                value={settings.hotel_name}
                onChange={(e) => setSettings({ ...settings, hotel_name: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label className="block text-primary font-semibold mb-1">
                Brand Slogan / Tagline
              </label>
              <input
                type="text"
                value={settings.slogan}
                onChange={(e) => setSettings({ ...settings, slogan: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label className="block text-primary font-semibold mb-1">Concierge Email *</label>
              <input
                type="email"
                required
                value={settings.contact_email}
                onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label className="block text-primary font-semibold mb-1">Reservations Phone *</label>
              <input
                type="text"
                required
                value={settings.contact_phone}
                onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-primary font-semibold mb-1">
                Property Physical Address *
              </label>
              <input
                type="text"
                required
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Operating Hours & Tax Rates */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-2xs space-y-4">
          <h3 className="font-display text-lg font-semibold text-primary border-b border-outline-variant/30 pb-2">
            ⏰ Check-In Hours & Tax Calculations
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-primary font-semibold mb-1">Check-In Time *</label>
              <input
                type="time"
                required
                value={settings.check_in_time}
                onChange={(e) => setSettings({ ...settings, check_in_time: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label className="block text-primary font-semibold mb-1">Check-Out Time *</label>
              <input
                type="time"
                required
                value={settings.check_out_time}
                onChange={(e) => setSettings({ ...settings, check_out_time: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label className="block text-primary font-semibold mb-1">Hotel Tax Rate (%) *</label>
              <input
                type="number"
                step="0.1"
                required
                value={settings.tax_rate_percent}
                onChange={(e) =>
                  setSettings({ ...settings, tax_rate_percent: parseFloat(e.target.value) || 0 })
                }
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label className="block text-primary font-semibold mb-1">Currency Symbol</label>
              <input
                type="text"
                required
                value={settings.currency_symbol}
                onChange={(e) => setSettings({ ...settings, currency_symbol: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary font-bold focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Bank Transfer Payment Account */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-2xs space-y-4">
          <h3 className="font-display text-lg font-semibold text-primary border-b border-outline-variant/30 pb-2">
            🏦 Guest Direct Bank Transfer Account Details
          </h3>
          <p className="text-xs text-on-surface-variant">
            These bank details are displayed to guests selecting "Bank Transfer" during checkout.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-primary font-semibold mb-1">Bank Name *</label>
              <input
                type="text"
                required
                value={settings.bank_name}
                onChange={(e) => setSettings({ ...settings, bank_name: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label className="block text-primary font-semibold mb-1">Account Number *</label>
              <input
                type="text"
                required
                value={settings.bank_account_number}
                onChange={(e) => setSettings({ ...settings, bank_account_number: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary font-mono font-bold focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label className="block text-primary font-semibold mb-1">Account Name *</label>
              <input
                type="text"
                required
                value={settings.bank_account_name}
                onChange={(e) => setSettings({ ...settings, bank_account_name: e.target.value })}
                className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Cancellation Policy */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-6 shadow-2xs space-y-4">
          <h3 className="font-display text-lg font-semibold text-primary border-b border-outline-variant/30 pb-2">
            📜 Reservation & Cancellation Policy
          </h3>

          <div className="text-xs">
            <label className="block text-primary font-semibold mb-1">
              Cancellation Policy Statement *
            </label>
            <textarea
              rows={3}
              required
              value={settings.cancellation_policy}
              onChange={(e) => setSettings({ ...settings, cancellation_policy: e.target.value })}
              className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSaving}
            className="px-8 py-3 bg-primary text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-primary-container transition-colors shadow-md disabled:opacity-50 flex items-center gap-2"
          >
            {isSaving && (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            Save Hotel Settings
          </button>
        </div>
      </form>
    </div>
  );
}
