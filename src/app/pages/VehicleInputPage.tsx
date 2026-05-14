import { useNavigate } from "react-router";
import { useState } from "react";
import { ArrowRight, Brain, Car } from "lucide-react";
import { normalizeEvaluationRecord, predictVehiclePrice, saveLocalReport } from "../../api/api";
import { getClientAuthUser } from "../auth";
import { toast } from "sonner";

export default function VehicleInputPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    brand: "",
    model: "",
    yom: "",
    mileage_km: "",
    fuel_type: "",
    engine_cc: "",
    gear: "",
    condition: "",
  });
  const [error, setError] = useState("");
  const [isPredicting, setIsPredicting] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const requiredFields = ["brand", "model", "yom", "mileage_km", "fuel_type", "engine_cc", "gear", "condition"];
  const invalidNumericField =
    error.includes("Year") ? "yom" :
    error.includes("Mileage") ? "mileage_km" :
    error.includes("Engine") ? "engine_cc" :
    "";
  const getFieldClass = (field: string) =>
    `w-full px-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${
      (touched[field] && !formData[field as keyof typeof formData]) || invalidNumericField === field ? "border-destructive/50 bg-destructive/5" : "border-border"
    }`;

  const markTouched = (field: string) => setTouched((current) => ({ ...current, [field]: true }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const missingFields = requiredFields.filter((field) => !formData[field as keyof typeof formData]);
    if (missingFields.length) {
      setTouched(Object.fromEntries(requiredFields.map((field) => [field, true])));
      setError("Please complete all required vehicle details.");
      toast.error("Please complete all required vehicle details.");
      return;
    }

    const year = Number(formData.yom);
    const mileage = Number(formData.mileage_km);
    const engineCapacity = Number(formData.engine_cc);

    if (year < 1990 || year > 2026) {
      setTouched((current) => ({ ...current, yom: true }));
      setError("Year of manufacture must be between 1990 and 2026.");
      toast.error("Year of manufacture must be between 1990 and 2026.");
      return;
    }

    if (!Number.isFinite(mileage) || mileage < 0 || mileage > 1000000) {
      setTouched((current) => ({ ...current, mileage_km: true }));
      setError("Mileage must be a valid value between 0 and 1,000,000 km.");
      toast.error("Mileage must be a valid value between 0 and 1,000,000 km.");
      return;
    }

    if (!Number.isFinite(engineCapacity) || engineCapacity < 300 || engineCapacity > 10000) {
      setTouched((current) => ({ ...current, engine_cc: true }));
      setError("Engine capacity must be a valid value between 300 and 10,000 cc.");
      toast.error("Engine capacity must be a valid value between 300 and 10,000 cc.");
      return;
    }

    setIsPredicting(true);
    const authUser = getClientAuthUser();
    const prediction = await predictVehiclePrice({
      ...formData,
      user_name: authUser?.name || "User Account",
      user_id: authUser?.id || null,
    });
    if (prediction.error) {
      setError(prediction.error);
      toast.error(prediction.error);
      setIsPredicting(false);
      return;
    }
    const latestEvaluation = normalizeEvaluationRecord({
      user: authUser,
      vehicle: formData,
      prediction,
    });
    saveLocalReport(latestEvaluation);
    toast.success("Market price prediction saved.");
    navigate("/prediction-result");
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-2">Vehicle Details</h2>
          <p className="text-muted-foreground">Provide vehicle specifications for market price prediction.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div>
                <label htmlFor="vehicle-brand" className="block mb-2">Brand *</label>
                <select
                  id="vehicle-brand"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  onBlur={() => markTouched("brand")}
                  className={getFieldClass("brand")}
                  required
                >
                  <option value="">Select Brand</option>
                  <option value="TOYOTA">Toyota</option>
                  <option value="HONDA">Honda</option>
                  <option value="NISSAN">Nissan</option>
                  <option value="MITSUBISHI">Mitsubishi</option>
                  <option value="SUZUKI">Suzuki</option>
                  <option value="MAZDA">Mazda</option>
                  <option value="BMW">BMW</option>
                  <option value="MERCEDES-BENZ">Mercedes-Benz</option>
                </select>
              </div>

              <div>
                <label htmlFor="vehicle-model" className="block mb-2">Model *</label>
                <input
                  type="text"
                  id="vehicle-model"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  onBlur={() => markTouched("model")}
                  placeholder="e.g., Corolla, Civic, Leaf"
                  className={getFieldClass("model")}
                  required
                />
              </div>

              <div>
                <label htmlFor="vehicle-yom" className="block mb-2">Year of Manufacture *</label>
                <select
                  id="vehicle-yom"
                  value={formData.yom}
                  onChange={(e) => setFormData({ ...formData, yom: e.target.value })}
                  onBlur={() => markTouched("yom")}
                  className={getFieldClass("yom")}
                  required
                >
                  <option value="">Select Year</option>
                  {Array.from({ length: 25 }, (_, i) => 2026 - i).map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="vehicle-mileage" className="block mb-2">Mileage (km) *</label>
                <input
                  type="number"
                  id="vehicle-mileage"
                  min="0"
                  max="1000000"
                  value={formData.mileage_km}
                  onChange={(e) => setFormData({ ...formData, mileage_km: e.target.value })}
                  onBlur={() => markTouched("mileage_km")}
                  placeholder="e.g., 45000"
                  className={getFieldClass("mileage_km")}
                  required
                />
              </div>

              <div>
                <label htmlFor="vehicle-fuel" className="block mb-2">Fuel Type *</label>
                <select
                  id="vehicle-fuel"
                  value={formData.fuel_type}
                  onChange={(e) => setFormData({ ...formData, fuel_type: e.target.value })}
                  onBlur={() => markTouched("fuel_type")}
                  className={getFieldClass("fuel_type")}
                  required
                >
                  <option value="">Select Fuel Type</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Electric">Electric</option>
                </select>
              </div>

              <div>
                <label htmlFor="vehicle-engine" className="block mb-2">Engine Capacity (cc) *</label>
                <input
                  type="number"
                  id="vehicle-engine"
                  min="300"
                  max="10000"
                  value={formData.engine_cc}
                  onChange={(e) => setFormData({ ...formData, engine_cc: e.target.value })}
                  onBlur={() => markTouched("engine_cc")}
                  placeholder="e.g., 1800"
                  className={getFieldClass("engine_cc")}
                  required
                />
              </div>

              <div>
                <label htmlFor="vehicle-gear" className="block mb-2">Transmission *</label>
                <select
                  id="vehicle-gear"
                  value={formData.gear}
                  onChange={(e) => setFormData({ ...formData, gear: e.target.value })}
                  onBlur={() => markTouched("gear")}
                  className={getFieldClass("gear")}
                  required
                >
                  <option value="">Select Transmission</option>
                  <option value="Manual">Manual</option>
                  <option value="Automatic">Automatic</option>
                </select>
              </div>

              <div>
                <label htmlFor="vehicle-condition" className="block mb-2">Condition *</label>
                <select
                  id="vehicle-condition"
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                  onBlur={() => markTouched("condition")}
                  className={getFieldClass("condition")}
                  required
                >
                  <option value="">Select Condition</option>
                  <option value="USED">Used</option>
                  <option value="NEW">New</option>
                </select>
              </div>

              <div>
                <label htmlFor="vehicle-image" className="block mb-2">Optional Vehicle Image for Report Preview</label>
                <input
                  type="file"
                  id="vehicle-image"
                  accept="image/*"
                  className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none form-control"
                />
              </div>

              <button
                type="submit"
                disabled={isPredicting}
                aria-label="Predict used vehicle market price"
                className="w-full py-4 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group interactive-button disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isPredicting ? <span className="spinner" /> : <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                {isPredicting ? "Predicting Market Price..." : "Predict Market Price"}
              </button>

              {error && (
                <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl p-3">
                  {error}
                </p>
              )}

              <div className="text-sm text-muted-foreground space-y-1">
                <p>Powered by Random Forest regression model.</p>
                <p>Estimated processing time: less than 3 seconds.</p>
              </div>
            </form>
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl p-6 md:p-8 border border-border surface-card">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <Car className="w-9 h-9 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold">How Vehicle Data Affects Valuation</h3>
                  <p className="text-sm text-muted-foreground">Structured inputs help the model estimate Sri Lankan market value.</p>
                </div>
              </div>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2"></div>
                  <span>Brand and model influence market demand.</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2"></div>
                  <span>Year and mileage affect vehicle depreciation.</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2"></div>
                  <span>Fuel type, transmission, and engine capacity support price estimation.</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2"></div>
                  <span>Condition is used as an additional valuation factor.</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-border surface-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <Brain className="w-5 h-5 text-green-600" />
                </div>
                <h3 className="font-semibold">Current Model</h3>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Model</p>
                  <p className="font-semibold">Random Forest Regressor</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Accuracy</p>
                  <p className="font-semibold text-green-600">87.6%</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Dataset</p>
                  <p className="font-semibold">9,788 vehicles</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Market</p>
                  <p className="font-semibold">Sri Lanka</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
