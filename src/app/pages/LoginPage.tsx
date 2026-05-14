import { Link, useNavigate } from "react-router";
import { Car, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { login } from "../../api/api";
import { setClientAuthUser } from "../auth";
import { toast } from "sonner";

export default function LoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "", remember: false });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim()) {
      setError("Email address is required.");
      toast.error("Email address is required.");
      return;
    }

    if (!formData.password.trim()) {
      setError("Password is required.");
      toast.error("Password is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    const result = await login({ email: formData.email, password: formData.password });

    if (!result.user || result.user.role !== "client") {
      setError(result.error || "Please check your client credentials.");
      toast.error(result.error || "Sign in failed.");
      setIsSubmitting(false);
      return;
    }

    setClientAuthUser(result.user, formData.remember);
    toast.success("Signed in successfully.");
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-64 h-64 bg-primary rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4 shadow-lg">
            <Car className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to VehicleAI</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-border p-8 surface-card">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <div>
              <label htmlFor="client-email" className="block mb-2 text-sm">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="email"
                  id="client-email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="user@vehicleai.com"
                  className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error ? "border-destructive/50" : "border-border"}`}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="client-password" className="block mb-2 text-sm">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="password"
                  id="client-password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter password"
                  className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error ? "border-destructive/50" : "border-border"}`}
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.remember}
                  onChange={(e) => setFormData({ ...formData, remember: e.target.checked })}
                  className="w-4 h-4 rounded border-border"
                />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md">
                Forgot password?
              </Link>
            </div>

            {error && <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl p-3">{error}</p>}

            <button type="submit" disabled={isSubmitting} aria-label="Sign in to VehicleAI" className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all shadow-md hover:shadow-lg interactive-button disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {isSubmitting && <span className="spinner" />}
              {isSubmitting ? "Signing In..." : "Sign In"}
            </button>

            <p className="text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/register" className="text-primary font-medium hover:underline">
                Register here
              </Link>
            </p>

            <p className="text-center text-sm text-muted-foreground">
              Admin?{" "}
              <Link to="/admin/login" className="text-primary font-medium hover:underline">
                Sign in here
              </Link>
            </p>
          </form>
        </div>

        <div className="text-center mt-6">
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
