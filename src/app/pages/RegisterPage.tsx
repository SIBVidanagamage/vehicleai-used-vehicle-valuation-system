import { Link, useNavigate } from "react-router";
import { Car, CheckCircle2, Lock, Mail, Phone, User } from "lucide-react";
import { useState } from "react";
import { register } from "../../api/api";
import { setClientAuthUser } from "../auth";
import { toast } from "sonner";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Full name is required.");
      toast.error("Full name is required.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Email address is required.");
      toast.error("Email address is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!formData.phone.trim()) {
      setError("Phone number is required.");
      toast.error("Phone number is required.");
      return;
    }

    if (!/^\+?[0-9\s-]{7,15}$/.test(formData.phone.trim())) {
      setError("Please enter a valid phone number.");
      toast.error("Please enter a valid phone number.");
      return;
    }

    if (!formData.password.trim()) {
      setError("Password is required.");
      toast.error("Password is required.");
      return;
    }

    if (!formData.confirmPassword.trim()) {
      setError("Confirm password is required.");
      toast.error("Confirm password is required.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      toast.error("Passwords do not match.");
      return;
    }

    if (!formData.agreeTerms) {
      setError("Please accept the terms and privacy policy.");
      toast.error("Please accept the terms and privacy policy.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await register({
        full_name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });
      setClientAuthUser(result.user || { name: formData.name, email: formData.email, phone: formData.phone, role: "client" }, true);
      toast.success("Account created successfully.");
      navigate("/dashboard");
    } catch {
      setError("Account registration failed. Please try again.");
      toast.error("Account registration failed. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8 relative overflow-hidden">
      {/* AI Pattern Background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-64 h-64 bg-primary rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4 shadow-lg">
            <Car className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Create Account</h1>
          <p className="text-muted-foreground">Join VehicleAI Pro to start vehicle evaluations</p>
        </div>

        {/* Register Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-border p-8 surface-card">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="register-name" className="block mb-2 text-sm">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  id="register-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="John Perera"
                  className="w-full pl-12 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none form-control"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="register-email" className="block mb-2 text-sm">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="email"
                    id="register-email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@example.com"
                    className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error.includes("email") ? "border-destructive/50" : "border-border"}`}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-phone" className="block mb-2 text-sm">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="tel"
                    id="register-phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+94 77 123 4567"
                    className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error.includes("phone") ? "border-destructive/50" : "border-border"}`}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="register-password" className="block mb-2 text-sm">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="password"
                    id="register-password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter password"
                    className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error.includes("Passwords") ? "border-destructive/50" : "border-border"}`}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-confirm-password" className="block mb-2 text-sm">Confirm Password</label>
                <div className="relative">
                  <CheckCircle2 className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="password"
                    id="register-confirm-password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="Confirm password"
                    className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error.includes("Passwords") ? "border-destructive/50" : "border-border"}`}
                    required
                  />
                </div>
              </div>
            </div>

            <label className="flex items-start gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={formData.agreeTerms}
                onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                className="mt-1 w-4 h-4 rounded border-border"
                required
              />
              <span>
                I agree to the{" "}
                <a href="#" className="text-primary hover:underline">
                  terms and privacy policy
                </a>
              </span>
            </label>

            {error && <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl p-3">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              aria-label="Create VehicleAI client account"
              className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all shadow-md hover:shadow-lg interactive-button disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting && <span className="spinner" />}
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </button>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="text-primary font-medium hover:underline">
                Sign in here
              </Link>
            </p>
          </form>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
