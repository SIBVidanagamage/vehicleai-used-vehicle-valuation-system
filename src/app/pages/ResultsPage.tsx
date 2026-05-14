import { Link, useNavigate } from "react-router";
import { CheckCircle, Download, MapPin, Share2, TrendingUp } from "lucide-react";
import { getLocalReport } from "../../api/api";
import { toast } from "sonner";
import { getClientAuthUser } from "../auth";

export default function ResultsPage() {
  const navigate = useNavigate();
  const report = getLocalReport("latest", getClientAuthUser());
  const formatCurrency = (value?: number) => `Rs. ${Number(value || 0).toLocaleString()}`;

  const saveReport = () => {
    toast.success("Report saved to your valuation history.");
    navigate("/reports");
  };

  const shareReport = async () => {
    const reportUrl = `${window.location.origin}/reports/${report?.report_id || report?.id || "latest"}`;
    try {
      await navigator.clipboard.writeText(reportUrl);
      toast.success("Report link copied.");
    } catch {
      toast.error("Unable to copy report link.");
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-semibold mb-2">Prediction Complete</h2>
            <p className="text-muted-foreground">Vehicle price prediction saved to your valuation history.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button aria-label="Share prediction result" onClick={shareReport} className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-xl hover:bg-muted transition-colors interactive-button">
              <Share2 className="w-4 h-4" />
              Share
            </button>
            <button
              onClick={saveReport}
              aria-label="Save valuation report"
              className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-xl hover:bg-muted transition-colors interactive-button"
            >
              <Download className="w-4 h-4" />
              Save Report
            </button>
            <Link
              to={`/reports/${report?.report_id || report?.id || "RPT-1001"}`}
              className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors interactive-button"
            >
              <Download className="w-4 h-4" />
              View Full Report
            </Link>
            <Link
              to="/damage-analysis"
              className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-xl hover:bg-muted transition-colors interactive-button"
            >
              Add Damage Analysis
            </Link>
            <Link
              to="/new-evaluation"
              className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-xl hover:bg-muted transition-colors interactive-button"
            >
              Start New Evaluation
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-6 md:p-8 shadow-xl text-white surface-card">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-lg mb-1 text-white/80">Estimated Market Price</h3>
                  <div className="flex items-baseline gap-3">
                    <p className="text-3xl md:text-5xl font-bold">{formatCurrency(report?.predicted_price_lkr)}</p>
                    <div className="flex items-center gap-1 text-green-300 bg-white/20 px-3 py-1 rounded-lg">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm font-medium">Saved Result</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white/80 text-sm mb-1">Confidence Score</p>
                  <p className="text-3xl font-bold">{report?.confidence_score || 87.6}%</p>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2 text-white/90">
                  <span>{formatCurrency(report?.min_price_lkr)}</span>
                  <span>{formatCurrency(report?.max_price_lkr)}</span>
                </div>
                <div className="relative h-3 bg-white/20 rounded-full overflow-hidden">
                  <div className="absolute inset-0 flex">
                    <div className="w-[15%] bg-transparent"></div>
                    <div className="w-[70%] bg-white/40 relative">
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                        <div className="w-6 h-6 bg-white rounded-full shadow-lg border-2 border-primary"></div>
                      </div>
                    </div>
                    <div className="flex-1 bg-transparent"></div>
                  </div>
                </div>
                <div className="text-center mt-2">
                  <p className="text-xs text-white/70">Estimated Price Range</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
              <h3 className="text-xl font-semibold mb-6">Prediction Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-4 bg-muted/40 rounded-xl">
                  <p className="text-muted-foreground mb-1">Model Used</p>
                  <p className="font-semibold">{report?.model_name || report?.prediction_model || "Random Forest Regressor"}</p>
                </div>
                <div className="p-4 bg-muted/40 rounded-xl">
                  <p className="text-muted-foreground mb-1">Training Dataset</p>
                  <p className="font-semibold">9,788 Sri Lankan vehicle records</p>
                </div>
                <div className="p-4 bg-muted/40 rounded-xl">
                  <p className="text-muted-foreground mb-1">MAE</p>
                  <p className="font-semibold">Rs. 492,425</p>
                </div>
                <div className="p-4 bg-muted/40 rounded-xl">
                  <p className="text-muted-foreground mb-1">RMSE</p>
                  <p className="font-semibold">Rs. 1,489,883</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
              <h3 className="text-xl font-semibold mb-4">Valuation Notes</h3>
              <p className="text-muted-foreground leading-relaxed">
                This valuation is generated using structured vehicle attributes and a trained machine learning model. The estimated price should be used as decision-support information and may vary based on live market demand, vehicle service history, and physical inspection.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-border surface-card">
              <h3 className="font-semibold mb-4">Vehicle Summary</h3>
              <div className="space-y-3 text-sm">
                {[
                  ["Brand", report?.brand || "Toyota"],
                  ["Model", report?.vehicle_model || report?.model || "Corolla"],
                  ["Year", report?.yom || "2020"],
                  ["Mileage", `${Number(report?.mileage_km || 45000).toLocaleString()} km`],
                  ["Fuel Type", report?.fuel_type || "Petrol"],
                  ["Engine Capacity", `${report?.engine_cc || 1800} cc`],
                  ["Transmission", report?.gear || "Automatic"],
                  ["Condition", report?.condition || "USED"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-medium">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-2xl p-6 border border-secondary/20 surface-card">
              <h3 className="font-semibold mb-3">AI Model Information</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Model Version</span>
                  <span className="font-medium">v1.0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Training Data</span>
                  <span className="font-medium">9,788 vehicles</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Accuracy</span>
                  <span className="font-medium text-green-600">87.6%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Market Region</span>
                  <span className="font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    Sri Lanka
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-green-900 mb-1">Prediction Ready</h3>
              <p className="text-sm text-green-700">Saved valuation result is ready for report view</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
