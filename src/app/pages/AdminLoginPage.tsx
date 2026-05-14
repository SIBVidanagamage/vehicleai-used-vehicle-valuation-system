import { Link, useNavigate } from "react-router";
import { Lock, Mail, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { adminLogin } from "../../api/api";
import { setAdminAuthUser } from "../auth";
import { addOverlayEscapeCleanup, cleanupBlockingOverlaysSoon } from "../overlayCleanup";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    cleanupBlockingOverlaysSoon();
    return addOverlayEscapeCleanup();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim()) {
      setError("Admin email is required.");
      toast.error("Admin email is required.");
      return;
    }

    if (!formData.password.trim()) {
      setError("Password is required.");
      toast.error("Password is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError("Please enter a valid admin email address.");
      toast.error("Please enter a valid admin email address.");
      return;
    }

    setIsSubmitting(true);
    const result = await adminLogin(formData);

    if (!result.user || result.user.role !== "admin") {
      setError(result.error || "Please check your admin credentials.");
      toast.error(result.error || "Admin sign in failed.");
      setIsSubmitting(false);
      return;
    }

    setAdminAuthUser(result.user, true);
    cleanupBlockingOverlaysSoon();
    toast.success("Admin signed in successfully.");
    navigate("/admin/dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-64 h-64 bg-primary rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4 shadow-lg">
            <Shield className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Admin Portal</h1>
          <p className="text-muted-foreground">Manage VehicleAI system operations and model performance.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-border p-8 surface-card">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <div>
              <label htmlFor="admin-email" className="block mb-2 text-sm">Admin Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="email"
                  id="admin-email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="admin@vehicleai.com"
                  className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error ? "border-destructive/50" : "border-border"}`}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block mb-2 text-sm">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="password"
                  id="admin-password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter password"
                  className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error ? "border-destructive/50" : "border-border"}`}
                  required
                />
              </div>
            </div>

            {error && <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl p-3">{error}</p>}

            <button type="submit" disabled={isSubmitting} aria-label="Sign in to VehicleAI admin portal" className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all shadow-md hover:shadow-lg interactive-button disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {isSubmitting && <span className="spinner" />}
              {isSubmitting ? "Signing In..." : "Sign In"}
            </button>

            <p className="text-center text-sm text-muted-foreground">
              <Link to="/login" className="text-primary font-medium hover:underline">
                Back to User Login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
