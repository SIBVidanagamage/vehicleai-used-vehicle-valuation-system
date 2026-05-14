import { Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const SETTINGS_KEY = "vehicleaiAdminSettings";

const defaultSettings = {
  systemName: "VehicleAI",
  marketRegion: "Sri Lanka",
  defaultCurrency: "LKR",
  reportVersion: "v1.0",
  priceModelVersion: "v1.0",
  damageModel: "Keras severity classifier",
  paintModel: "YOLOv8 paint detector",
  reportDisclaimer: "AI-generated reports are decision-support information and should be confirmed with manual inspection.",
  inspectionReminder: "Final vehicle value should be confirmed with physical inspection and current market comparison.",
  adminContact: "admin@vehicleai.com",
};

function readSettings() {
  try {
    return { ...defaultSettings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") };
  } catch {
    return defaultSettings;
  }
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(readSettings);

  const updateSetting = (key: keyof typeof defaultSettings, value: string) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const handleSave = () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    toast.success("Settings saved locally.");
  };

  const sections = [
    {
      title: "System Information",
      fields: [
        ["systemName", "System Name"],
        ["marketRegion", "Market Region"],
        ["defaultCurrency", "Default Currency"],
        ["reportVersion", "Report Version"],
      ],
    },
    {
      title: "Model Metadata",
      fields: [
        ["priceModelVersion", "Price Model Version"],
        ["damageModel", "Damage Model"],
        ["paintModel", "Paint Model"],
      ],
    },
    {
      title: "Report Settings",
      fields: [
        ["reportDisclaimer", "Report Disclaimer"],
        ["inspectionReminder", "Inspection Reminder"],
      ],
    },
    {
      title: "Admin Profile",
      fields: [["adminContact", "Admin Contact Email"]],
    },
  ] as const;

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold mb-1">Settings</h2>
        <p className="text-muted-foreground">System, model, report, and admin profile settings.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {sections.map((section) => (
          <div key={section.title} className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
            <h3 className="text-xl font-semibold mb-6">{section.title}</h3>
            <div className="space-y-4">
              {section.fields.map(([key, label]) => (
                <div key={`${section.title}-${key}`}>
                  <label className="block text-sm mb-2">{label}</label>
                  <input
                    value={settings[key]}
                    onChange={(event) => updateSetting(key, event.target.value)}
                    className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none form-control"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button onClick={handleSave} className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 shadow-md interactive-button">
        <Save className="w-5 h-5" /> Save Settings
      </button>
    </div>
  );
}
