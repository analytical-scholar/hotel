import { useState } from "react";
import {
  ScheduledReportConfig,
  getScheduledReportConfigs,
  saveScheduledReportConfig,
  toggleScheduledReportStatus,
} from "@/services/reportsService";

interface ScheduledReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ScheduledReportsModal({ isOpen, onClose }: ScheduledReportsModalProps) {
  const [configs, setConfigs] = useState<ScheduledReportConfig[]>(getScheduledReportConfigs());
  const [showAddForm, setShowAddForm] = useState(false);

  const [reportType, setReportType] =
    useState<ScheduledReportConfig["reportType"]>("Daily Revenue Email");
  const [frequency, setFrequency] = useState<ScheduledReportConfig["frequency"]>("Daily");
  const [recipientEmail, setRecipientEmail] = useState("");

  if (!isOpen) return null;

  const handleToggle = (id: string) => {
    toggleScheduledReportStatus(id);
    setConfigs(getScheduledReportConfigs());
  };

  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientEmail.trim()) return;

    saveScheduledReportConfig({
      reportType,
      frequency,
      recipientEmail: recipientEmail.trim(),
      enabled: true,
    });

    setConfigs(getScheduledReportConfigs());
    setShowAddForm(false);
    setRecipientEmail("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-primary font-display flex items-center gap-2">
              ⏰ Automated Scheduled Reports
            </h3>
            <p className="text-xs text-on-surface-variant">
              Configure automated recurring PDF / CSV email digest dispatches
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold"
          >
            ✕
          </button>
        </div>

        {/* Existing Configs List */}
        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
          {configs.map((cfg) => (
            <div
              key={cfg.id}
              className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-primary">{cfg.reportType}</span>
                  <span className="px-2 py-0.5 bg-slate-200 text-slate-800 rounded-md text-[10px] font-bold uppercase">
                    {cfg.frequency}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Recipient: <span className="font-mono text-slate-700">{cfg.recipientEmail}</span>
                </p>
              </div>

              <button
                onClick={() => handleToggle(cfg.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  cfg.enabled
                    ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                    : "bg-slate-200 text-slate-600 border border-slate-300"
                }`}
              >
                {cfg.enabled ? "Active" : "Paused"}
              </button>
            </div>
          ))}
        </div>

        {/* Add New Subscription Toggle / Form */}
        {!showAddForm ? (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full py-2.5 bg-primary hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors shadow-2xs flex items-center justify-center gap-1.5"
          >
            ➕ Schedule New Report Email
          </button>
        ) : (
          <form
            onSubmit={handleCreateSchedule}
            className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs"
          >
            <h4 className="font-bold text-primary">Configure Automated Email Subscription</h4>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as ScheduledReport["reportType"])}
                className="w-full p-2 border border-slate-300 rounded-lg bg-white"
              >
                <option value="Daily Revenue Email">Daily Revenue Email</option>
                <option value="Weekly Occupancy Report">Weekly Occupancy Report</option>
                <option value="Monthly Financial Report">Monthly Financial Report</option>
                <option value="Custom Digest">Custom Executive Digest</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Frequency</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as ScheduledReport["frequency"])}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Recipient Email</label>
                <input
                  type="email"
                  placeholder="executive@skylinesuites.com"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  required
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 bg-slate-200 text-slate-700 font-bold rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 bg-emerald-800 text-white font-bold rounded-lg text-xs"
              >
                Save Schedule
              </button>
            </div>
          </form>
        )}

        <div className="text-[11px] text-slate-400 text-center border-t border-slate-100 pt-2">
          Architecture ready for background cron / automated email dispatches via Supabase Edge
          Functions.
        </div>
      </div>
    </div>
  );
}
