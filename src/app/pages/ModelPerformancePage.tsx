import { Activity, AlertCircle, BrainCircuit, Code2, Database, FileText, Image, Layers, Route, Settings2, TrendingUp, Wand2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const performanceData = [
  { metric: "R2", value: 87.6 },
  { metric: "MAE", value: 492425 },
  { metric: "RMSE", value: 1489883 },
];

const accuracySummary = [
  { label: "Price R2", accuracy: 87.6 },
  { label: "Paint mAP50", accuracy: 39.5 },
  { label: "Paint mAP50-95", accuracy: 24.5 },
];

const pipelineSteps = [
  {
    title: "User Input",
    icon: FileText,
    description: "Vehicle specifications are collected from the evaluation form, including brand, model, year, mileage, fuel type, engine capacity, transmission, and condition.",
  },
  {
    title: "Feature Processing",
    icon: Settings2,
    description: "Structured inputs are normalized into the trained feature format, including label encoding and vehicle age calculation before prediction.",
  },
  {
    title: "ML Prediction Engine",
    icon: BrainCircuit,
    description: "The Flask backend loads the saved Random Forest model and encoders from Pickle files to generate the Sri Lankan market price estimate.",
  },
  {
    title: "Report Generation",
    icon: FileText,
    description: "Prediction results, valuation ranges, model metrics, and optional analysis summaries are stored and presented in the valuation report.",
  },
  {
    title: "Computer Vision Analysis",
    icon: Image,
    description: "Damage images are classified by the Keras severity model, while paint damage is detected using the trained YOLOv8 object detection model.",
  },
];

const moduleDescriptions = [
  {
    title: "Price Prediction Module",
    icon: TrendingUp,
    summary: "Uses the trained Random Forest Regressor to estimate used vehicle market value from structured Sri Lankan vehicle attributes.",
  },
  {
    title: "Damage Analysis Module",
    icon: Layers,
    summary: "Uses the trained Keras damage classifier to predict Minor, Moderate, or Severe damage from uploaded vehicle images.",
  },
  {
    title: "Paint / Repaint Analysis Module",
    icon: Wand2,
    summary: "Uses a YOLOv8 object detection model trained on the paint damage dataset to detect Crack, Dent, Paint-Crack, Paint-fading, Rust, and Scratch classes.",
  },
  {
    title: "Deployment Stack",
    icon: Code2,
    summary: "Frontend is built with React, while prediction integration uses Flask, Python, saved Pickle model artifacts, and structured local/API report storage.",
  },
];

export default function ModelPerformancePage() {
  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-2">Model Performance Overview</h2>
          <p className="text-muted-foreground">Model evaluation metrics for price prediction, damage classification, and paint damage detection.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-border surface-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <h3 className="text-sm text-muted-foreground mb-1">R2 Score</h3>
            <p className="text-3xl font-bold text-primary">87.6%</p>
            <p className="text-xs text-muted-foreground mt-1">Random Forest regression model</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-border surface-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <h3 className="text-sm text-muted-foreground mb-1">MAE</h3>
            <p className="text-3xl font-bold">Rs. 492,425</p>
            <p className="text-xs text-muted-foreground mt-1">Mean absolute error</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-border surface-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <h3 className="text-sm text-muted-foreground mb-1">RMSE</h3>
            <p className="text-3xl font-bold">Rs. 1,489,883</p>
            <p className="text-xs text-muted-foreground mt-1">Root mean square error</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-border surface-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                <Database className="w-6 h-6 text-cyan-600" />
              </div>
            </div>
            <h3 className="text-sm text-muted-foreground mb-1">Training Dataset</h3>
            <p className="text-3xl font-bold">9,788</p>
            <p className="text-xs text-muted-foreground mt-1">Sri Lankan vehicle records</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-1">Model Accuracy Summary</h3>
              <p className="text-sm text-muted-foreground">Summary of available evaluation metrics across trained models</p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={accuracySummary}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#1E3A8A"
                  strokeWidth={3}
                  dot={{ fill: "#1E3A8A", r: 5 }}
                  name="Metric %"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-1">Prediction Error Metrics</h3>
              <p className="text-sm text-muted-foreground">Model evaluation summary for prediction error</p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performanceData.filter((item) => item.metric !== "R2")}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="metric" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                  }}
                />
                <Legend />
                <Bar dataKey="value" fill="#1E3A8A" name="Error Value (Rs.)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl p-6 md:p-8 border border-primary/20 surface-card">
          <h3 className="text-xl font-semibold mb-6">Current Model Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-sm">
            <div className="bg-white rounded-xl p-4">
              <p className="text-muted-foreground mb-1">Model Version</p>
              <p className="text-xl font-bold">v1.0</p>
            </div>
            <div className="bg-white rounded-xl p-4">
              <p className="text-muted-foreground mb-1">Training Dataset</p>
              <p className="text-xl font-bold">9,788</p>
            </div>
            <div className="bg-white rounded-xl p-4">
              <p className="text-muted-foreground mb-1">Last Updated</p>
              <p className="text-xl font-bold">2026</p>
            </div>
            <div className="bg-white rounded-xl p-4">
              <p className="text-muted-foreground mb-1">Future Retraining</p>
              <p className="text-lg font-bold">More vehicle and paint images</p>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
          <div className="flex items-start gap-4 mb-8">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Route className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-1">System Architecture / AI Pipeline</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                VehicleAI combines a trained machine learning price prediction service with report generation and computer vision based image analysis. The current AI components include the Random Forest price prediction model, Keras damage severity classifier, and YOLOv8 paint damage detector.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            {pipelineSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="relative bg-muted/30 rounded-2xl p-4 border border-border">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center mb-4 shadow-sm">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">Step {index + 1}</p>
                  <h4 className="font-semibold mb-2">{step.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {moduleDescriptions.map((module) => {
              const Icon = module.icon;
              return (
                <div key={module.title} className="rounded-2xl border border-border p-5 bg-white shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">{module.title}</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">{module.summary}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4">
              <p className="text-muted-foreground mb-1">Price Algorithm</p>
              <p className="font-semibold">Random Forest Regressor</p>
            </div>
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4">
              <p className="text-muted-foreground mb-1">Damage Model</p>
              <p className="font-semibold">Keras image classifier</p>
            </div>
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4">
              <p className="text-muted-foreground mb-1">Paint Detector</p>
              <p className="font-semibold">YOLOv8n, mAP50 39.5%</p>
            </div>
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4">
              <p className="text-muted-foreground mb-1">Deployment Stack</p>
              <p className="font-semibold">React / Flask / Python / Pickle / Keras / YOLOv8</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
