import { Link } from "react-router";
import { AlertTriangle, CheckCircle2, ImagePlus, RotateCcw, Upload, X } from "lucide-react";
import { ChangeEvent, useMemo, useState } from "react";
import { getLocalReport, mapDamagePredictionToAnalysis, predictVehicleDamage, saveDamageAnalysisResult } from "../../api/api";
import { toast } from "sonner";
import { getClientAuthUser } from "../auth";

type UploadSlot = {
  key: string;
  label: string;
  file: File | null;
  preview: string;
};

type DamageResult = {
  damage_status: string;
  damage_type?: string;
  damaged_area?: string;
  repair_cost_estimate?: string;
  vehicle_value_impact?: string;
  confidence: number;
  uploaded_images_count: number;
  detected_issues: string[];
  recommendation: string;
  prototype_note: string;
  ai_prediction?: {
    damage_type: string;
    predicted_class?: string;
    confidence: number;
  };
};

const uploadLabels = [
  ["front", "Front View"],
  ["rear", "Rear View"],
  ["left", "Left Side"],
  ["right", "Right Side"],
  ["closeup", "Close-up Damage Image"],
];

function createInitialSlots(): UploadSlot[] {
  return uploadLabels.map(([key, label]) => ({ key, label, file: null, preview: "" }));
}

export default function DamageAnalysisPage() {
  const latestReport = getLocalReport("latest", getClientAuthUser());
  const [uploads, setUploads] = useState<UploadSlot[]>(createInitialSlots);
  const [error, setError] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<DamageResult | null>(latestReport?.damage_analysis || null);

  const uploadedCount = useMemo(() => uploads.filter((slot) => slot.file).length, [uploads]);
  const reportPath = latestReport ? `/reports/${latestReport.report_id || latestReport.id}` : "/reports";

  const handleFileChange = (key: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload image files only.");
      toast.error("Please upload image files only.");
      return;
    }

    setError("");
    setUploads((current) =>
      current.map((slot) => {
        if (slot.key !== key) return slot;
        if (slot.preview) URL.revokeObjectURL(slot.preview);
        return { ...slot, file, preview: URL.createObjectURL(file) };
      })
    );
  };

  const removeImage = (key: string) => {
    setUploads((current) =>
      current.map((slot) => {
        if (slot.key !== key) return slot;
        if (slot.preview) URL.revokeObjectURL(slot.preview);
        return { ...slot, file: null, preview: "" };
      })
    );
  };

  const clearImages = () => {
    uploads.forEach((slot) => {
      if (slot.preview) URL.revokeObjectURL(slot.preview);
    });
    setUploads(createInitialSlots());
    setResult(null);
    setError("");
    toast.success("Uploaded images cleared.");
  };

  const analyzeDamage = async () => {
    setError("");
    if (!uploadedCount) {
      setError("Please upload at least one vehicle image before analysis.");
      toast.error("Please upload at least one vehicle image before analysis.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const selectedFile = uploads.find((slot) => slot.key === "front")?.file;
      if (!selectedFile) {
        setError("Please upload a front vehicle image before analysis.");
        toast.error("Please upload a front vehicle image before analysis.");
        setIsAnalyzing(false);
        return;
      }

      const prediction = await predictVehicleDamage(selectedFile);
      if (prediction.error) {
        const message = prediction.details ? `${prediction.error} ${prediction.details}` : prediction.error;
        setError(message);
        toast.error(prediction.error);
        setIsAnalyzing(false);
        return;
      }

      const analysisResult = mapDamagePredictionToAnalysis(prediction, uploadedCount, latestReport?.predicted_price_lkr);
      const savedResult = saveDamageAnalysisResult({
        ...analysisResult,
        report_id: latestReport?.report_id || latestReport?.report_code,
        evaluation_id: latestReport?.id,
        image_names: uploads.filter((slot) => slot.file).map((slot) => slot.file?.name),
      });
      setResult(savedResult);
      toast.success("AI damage prediction completed and saved.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Damage prediction failed.";
      setError(message);
      toast.error("Damage prediction failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold mb-2">Vehicle Damage Analysis</h2>
            <p className="text-muted-foreground">Upload vehicle images to support exterior condition assessment.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={reportPath} className="px-5 py-3 bg-white border border-border rounded-xl hover:bg-muted interactive-button">
              Back to Report
            </Link>
            <Link to="/dashboard" className="px-5 py-3 bg-white border border-border rounded-xl hover:bg-muted interactive-button">
              Back to Dashboard
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-8">
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-border shadow-sm surface-card">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {uploads.map((slot) => (
                <div key={slot.key} className="border border-border rounded-2xl p-4 bg-muted/20">
                  <div className="flex items-center justify-between mb-3">
                    <label htmlFor={`damage-${slot.key}`} className="font-medium">{slot.label}</label>
                    {slot.file && (
                      <button
                        type="button"
                        aria-label={`Remove ${slot.label} image`}
                        onClick={() => removeImage(slot.key)}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-destructive interactive-button"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <label
                    htmlFor={`damage-${slot.key}`}
                    className="min-h-48 rounded-xl border border-dashed border-border bg-white flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors overflow-hidden"
                  >
                    {slot.preview ? (
                      <img src={slot.preview} alt={`${slot.label} preview`} className="w-full h-48 object-cover" />
                    ) : (
                      <div className="p-6">
                        <ImagePlus className="w-10 h-10 text-primary/50 mx-auto mb-3" />
                        <p className="text-sm font-medium">Upload {slot.label}</p>
                        <p className="text-xs text-muted-foreground mt-1">Image file only</p>
                      </div>
                    )}
                  </label>

                  <input
                    id={`damage-${slot.key}`}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => handleFileChange(slot.key, event)}
                  />

                  <p className="text-sm text-muted-foreground mt-3 truncate">
                    {slot.file?.name || "No image selected"}
                  </p>
                </div>
              ))}
            </div>

            {error && (
              <div className="mt-6 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl p-3">
                {error}
              </div>
            )}

            <div className="flex flex-wrap gap-3 mt-8">
              <button
                type="button"
                onClick={analyzeDamage}
                disabled={isAnalyzing}
                aria-label="Analyze uploaded vehicle damage images"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary/90 shadow-md interactive-button disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? <span className="spinner" /> : <Upload className="w-5 h-5" />}
                {isAnalyzing ? "Analyzing Images..." : "Analyze Damage"}
              </button>
              <button
                type="button"
                onClick={clearImages}
                className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-border rounded-xl hover:bg-muted interactive-button"
              >
                <RotateCcw className="w-5 h-5" />
                Clear Images
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl p-6 border border-border surface-card">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI Damage Classification</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Uploaded vehicle images are sent to the Flask backend and classified by the trained Keras damage model.
              </p>
            </div>

            {result ? (
              <div className="bg-white rounded-2xl p-6 border border-border shadow-sm surface-card">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Damage Analysis Summary</h3>
                    <p className="text-xs text-muted-foreground">AI result saved to latest report</p>
                  </div>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Damage Status</span>
                    <span className="font-semibold text-right">{result.damage_status}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Damaged Area</span>
                    <span className="font-semibold text-right">{result.damaged_area || "Uploaded exterior image area"}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Repair Cost Estimate</span>
                    <span className="font-semibold text-right">{result.repair_cost_estimate || "Manual estimate required"}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Vehicle Value Impact</span>
                    <span className="font-semibold text-right">{result.vehicle_value_impact || "Manual value adjustment required"}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Confidence</span>
                    <span className="font-semibold text-primary">{Number(result.confidence || result.ai_prediction?.confidence || 0).toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Uploaded Images Count</span>
                    <span className="font-semibold">{result.uploaded_images_count}</span>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-2">Detected Issues</p>
                    <ul className="space-y-2">
                      {result.detected_issues.map((issue) => (
                        <li key={issue} className="flex gap-2">
                          <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2"></span>
                          <span>{issue}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-3 rounded-xl bg-muted/40">
                    <p className="text-muted-foreground mb-1">Recommendation</p>
                    <p className="font-medium">{result.recommendation}</p>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed border-t border-border pt-4 bg-muted/30 rounded-xl p-3">
                    {result.prototype_note}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 border border-border shadow-sm surface-card empty-state">
                <h3 className="font-semibold mb-2">No analysis result yet</h3>
                <p className="text-sm text-muted-foreground">
                  Upload a vehicle image and run analysis to generate an AI damage classification.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
