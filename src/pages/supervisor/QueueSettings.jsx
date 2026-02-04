import React, { useState } from "react";
import {
  Settings,
  Bell,
  Timer,
  Shield,
  Save,
  CheckCircle2,
} from "lucide-react";

const QueueSettings = () => {
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Handle a fake save action
  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000); // Reset success message
    }, 1000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header with Save Button */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Queue Settings
          </h1>
          <p className="text-slate-500 text-sm">
            Configure branch logic and operational thresholds
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
            saved
              ? "bg-emerald-500 text-white shadow-emerald-100"
              : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100"
          } shadow-lg disabled:opacity-70`}
        >
          {isSaving ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : null}
          {saved ? (
            <CheckCircle2 size={18} />
          ) : isSaving ? (
            "Saving..."
          ) : (
            <Save size={18} />
          )}
          {saved ? "Changes Saved" : !isSaving && "Save Changes"}
        </button>
      </div>

      <div className="space-y-6">
        {/* Section 1: SLA */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm group hover:border-indigo-100 transition-colors">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Timer size={20} />
            </div>
            <h2 className="font-bold text-slate-800">SLA Thresholds</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                Max Wait Time (Mins)
              </label>
              <input
                type="number"
                defaultValue="15"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                Service Target (Mins)
              </label>
              <input
                type="number"
                defaultValue="5"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Notifications */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm group hover:border-indigo-100 transition-colors">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Bell size={20} />
            </div>
            <h2 className="font-bold text-slate-800">Automated Alerts</h2>
          </div>
          <div className="space-y-3">
            <SettingToggle
              label="Alert supervisor on SLA breach"
              defaultChecked
            />
            <SettingToggle label="Display 'Low Staff' warning to customers" />
            <SettingToggle
              label="Auto-close counter if idle for 30 mins"
              defaultChecked={false}
            />
          </div>
        </div>

        {/* Section 3: Security */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm group hover:border-indigo-100 transition-colors">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Shield size={20} />
            </div>
            <h2 className="font-bold text-slate-800">Security & Access</h2>
          </div>
          <div className="space-y-3">
            <SettingToggle
              label="Allow agents to transfer tickets"
              defaultChecked
            />
            <SettingToggle
              label="Supervisor approval for ticket deletion"
              defaultChecked
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-component for clean Toggles
const SettingToggle = ({ label, defaultChecked = false }) => (
  <label className="flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors group/row">
    <span className="text-sm font-semibold text-slate-700 group-hover/row:text-slate-900 transition-colors">
      {label}
    </span>
    <div className="relative inline-flex items-center cursor-pointer">
      <input
        type="checkbox"
        defaultChecked={defaultChecked}
        className="sr-only peer"
      />
      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
    </div>
  </label>
);

export default QueueSettings;
