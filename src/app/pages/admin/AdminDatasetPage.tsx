import { Database, Download, TableProperties } from "lucide-react";

const priceFeatures = ["Brand", "Model", "YOM", "Engine (cc)", "Gear", "Fuel Type", "Mileage (KM)", "Condition", "Price"];
const paintClasses = ["Crack", "Dent", "PDR-Dent", "Paint-Crack", "Paint-fading", "Rust", "Scratch"];

const datasetSources = [
  ["Price Dataset", "Sri Lankan used vehicle records prepared for structured regression"],
  ["Paint Dataset", "Roboflow YOLOv8 car paint damage detection dataset"],
  ["Damage Model Data", "Vehicle damage image dataset used for severity classification"],
];

const trainingDetails = [
  ["Price Model", "Random Forest Regressor"],
  ["Price Records", "9,788"],
  ["Damage Model", "Keras image classifier"],
  ["Paint Model", "YOLOv8n object detector"],
  ["Paint Images", "456"],
  ["Paint Training", "25 epochs"],
  ["Paint mAP50", "39.5%"],
  ["Paint mAP50-95", "24.5%"],
];

const qualityNotes = [
  "Paint dataset size is limited, so subtle damage can still be missed.",
  "Lighting, blur, reflections, and camera angle can affect image model results.",
  "AI outputs should be used as decision-support evidence with manual inspection.",
];

export default function AdminDatasetPage() {
  const cards = [
    ["Price Records", "9,788", Database],
    ["Price Features", "8 + target", TableProperties],
    ["Paint Images", "456", Database],
    ["Paint Classes", "7", TableProperties],
  ];

  const handleDownloadSummary = () => {
    const summary = {
      generated_at: new Date().toISOString(),
      price_dataset: {
        records: 9788,
        region: "Sri Lanka",
        model: "Random Forest Regressor",
        features: priceFeatures,
      },
      damage_model: {
        model: "Keras image classifier",
        classes: ["Minor Damage", "Moderate Damage", "Severe Damage"],
      },
      paint_dataset: {
        images: 456,
        model: "YOLOv8n object detector",
        training_epochs: 25,
        map50: 0.395,
        map50_95: 0.245,
        classes: paintClasses,
      },
      quality_notes: qualityNotes,
    };
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vehicleai_dataset_summary.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold mb-1">Dataset Management</h2>
        <p className="text-muted-foreground">Dataset summary for the current price and paint damage models.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button onClick={handleDownloadSummary} className="inline-flex items-center gap-2 px-5 py-3 bg-primary text-white rounded-xl hover:bg-primary/90 interactive-button">
          <Download className="w-5 h-5" />
          Download Dataset Summary
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {cards.map(([title, value, Icon]) => (
          <div key={title as string} className="bg-white rounded-2xl p-6 shadow-sm border border-border surface-card">
            <Icon className="w-8 h-8 text-primary mb-4" />
            <p className="text-sm text-muted-foreground">{title as string}</p>
            <p className="text-2xl font-bold mt-1">{value as string}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
          <h3 className="text-xl font-semibold mb-2">Vehicle Price Dataset</h3>
          <p className="text-sm text-muted-foreground mb-6">Structured Sri Lankan used vehicle records used by the valuation model.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {priceFeatures.map((feature) => (
              <div key={feature} className="p-4 bg-muted/40 rounded-xl font-medium">{feature}</div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
          <h3 className="text-xl font-semibold mb-2">Paint Damage YOLOv8 Dataset</h3>
          <p className="text-sm text-muted-foreground mb-6">Roboflow YOLOv8 dataset used for paint damage object detection.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paintClasses.map((item) => (
              <div key={item} className="p-4 bg-muted/40 rounded-xl font-medium">{item}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
          <h3 className="text-xl font-semibold mb-4">Dataset Sources</h3>
          <div className="space-y-3">
            {datasetSources.map(([label, value]) => (
              <div key={label} className="p-4 bg-muted/40 rounded-xl">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="font-medium mt-1">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
          <h3 className="text-xl font-semibold mb-4">Training Details</h3>
          <div className="space-y-3">
            {trainingDetails.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 p-3 bg-muted/40 rounded-xl">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-semibold text-right">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
          <h3 className="text-xl font-semibold mb-4">Data Quality Notes</h3>
          <ul className="space-y-3">
            {qualityNotes.map((note) => (
              <li key={note} className="p-3 bg-muted/40 rounded-xl text-muted-foreground">
                {note}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border border-border rounded-2xl p-6 bg-white surface-card">
        <h3 className="text-xl font-semibold mb-2">Training Status</h3>
        <p className="text-muted-foreground">
          Price prediction uses the trained Random Forest model. Paint analysis uses the trained YOLOv8 object detector saved in the backend models folder.
        </p>
      </div>
    </div>
  );
}
