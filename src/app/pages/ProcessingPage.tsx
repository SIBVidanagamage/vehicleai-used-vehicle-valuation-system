import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Brain, Car, Database, CheckCircle } from "lucide-react";

const processingSteps = [
  { id: 1, label: "Analyzing vehicle metadata", icon: Car },
  { id: 2, label: "Preparing structured model inputs", icon: Database },
  { id: 3, label: "Running Random Forest price prediction model", icon: Brain },
  { id: 4, label: "Generating valuation summary", icon: CheckCircle },
];

export default function ProcessingPage() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => navigate("/prediction-result"), 500);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [navigate]);

  useEffect(() => {
    const step = Math.floor((progress / 100) * processingSteps.length);
    setCurrentStep(Math.min(step, processingSteps.length - 1));
  }, [progress]);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-8 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5">
      <div className="max-w-2xl w-full">
        {/* AI Scanning Animation */}
        <div className="text-center mb-12">
          <motion.div
            className="relative w-48 h-48 mx-auto mb-8"
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          >
            {/* Outer Ring */}
            <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
            
            {/* Rotating Ring */}
            <motion.div
              className="absolute inset-4 border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            ></motion.div>

            {/* Center Icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center shadow-lg">
                <Brain className="w-12 h-12 text-white" />
              </div>
            </div>
          </motion.div>

          <h2 className="text-3xl font-bold mb-3">Price Prediction in Progress</h2>
          <p className="text-lg text-muted-foreground mb-8">
            The model is analyzing vehicle specifications for market valuation...
          </p>

          {/* Progress Bar */}
          <div className="max-w-md mx-auto mb-8">
            <div className="flex items-center justify-between mb-2 text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-semibold text-primary">{progress}%</span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              ></motion.div>
            </div>
          </div>
        </div>

        {/* Processing Steps */}
        <div className="space-y-4">
          {processingSteps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === currentStep;
            const isComplete = index < currentStep;

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
                  isActive
                    ? "bg-primary/10 border border-primary/20"
                    : isComplete
                    ? "bg-green-50 border border-green-200"
                    : "bg-white border border-border"
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isActive
                      ? "bg-primary text-white"
                      : isComplete
                      ? "bg-green-500 text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isComplete ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    <Icon className="w-6 h-6" />
                  )}
                </div>
                <div className="flex-1">
                  <p
                    className={`font-medium ${
                      isActive
                        ? "text-primary"
                        : isComplete
                        ? "text-green-700"
                        : "text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
                {isActive && (
                  <div className="flex gap-1">
                    <motion.div
                      className="w-2 h-2 bg-primary rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    ></motion.div>
                    <motion.div
                      className="w-2 h-2 bg-primary rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                    ></motion.div>
                    <motion.div
                      className="w-2 h-2 bg-primary rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                    ></motion.div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Note */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>This process typically takes less than 3 seconds</p>
          <p className="mt-1">Please do not close this window</p>
        </div>
      </div>
    </div>
  );
}
