import { Link } from "react-router";
import { Car, Brain, Database, TrendingUp, ArrowRight } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

export default function CoverPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E3A8A] via-[#2563eb] to-[#06B6D4] flex items-center justify-center p-8">
      <div className="max-w-6xl w-full">
        <div className="text-center space-y-8">
          {/* Logo and Title */}
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-2xl border border-white/30">
                <Car className="w-12 h-12 text-white" />
              </div>
            </div>
            
            <h1 className="text-6xl font-bold text-white mb-4">
              VehicleAI
            </h1>
            
            <p className="text-2xl text-white/90 font-medium">
              AI-Based Used Vehicle Price Prediction System
            </p>
            
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              Built for the Sri Lankan used vehicle market
            </p>
          </div>

          {/* AI Car Illustration */}
          <div className="my-12 relative">
            <div className="absolute inset-0 bg-white/10 blur-3xl rounded-full"></div>
            <div className="relative bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1658401598980-c2276a6aba14?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBjYXIlMjB0ZWNobm9sb2d5JTIwQUl8ZW58MXx8fHwxNzcyNTE3NzU0fDA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="AI Car Technology"
                className="w-full max-w-3xl mx-auto rounded-2xl shadow-2xl"
              />
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <Brain className="w-10 h-10 text-white mb-3 mx-auto" />
              <h3 className="text-white font-semibold text-lg mb-2">AI-Powered</h3>
              <p className="text-white/80 text-sm">Random Forest regression for vehicle price prediction</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <Database className="w-10 h-10 text-white mb-3 mx-auto" />
              <h3 className="text-white font-semibold text-lg mb-2">Sri Lankan Dataset</h3>
              <p className="text-white/80 text-sm">Trained on 9,788 local vehicle records</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <TrendingUp className="w-10 h-10 text-white mb-3 mx-auto" />
              <h3 className="text-white font-semibold text-lg mb-2">Market Insights</h3>
              <p className="text-white/80 text-sm">Real-time pricing based on Sri Lankan market</p>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-4 justify-center items-center">
            <Link
              to="/login"
              className="px-8 py-4 bg-white text-primary rounded-xl font-semibold hover:bg-white/90 transition-all shadow-xl flex items-center gap-2 group"
            >
              Get Started
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Footer */}
          <div className="mt-16 text-white/60 text-sm">
            <p>Final Year Software Engineering Project</p>
            <p className="mt-1">University of Sri Lanka • 2026</p>
          </div>
        </div>
      </div>
    </div>
  );
}
