import { Link, useNavigate } from "react-router";
import { Car, KeyRound, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { checkForgotPasswordEmail, resetForgotPassword, sendForgotPasswordOtp, verifyForgotPasswordOtp } from "../../api/api";
import { toast } from "sonner";

type ResetStep = "email" | "otp" | "reset";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<ResetStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [passwords, setPasswords] = useState({ password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [otpStatus, setOtpStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateEmail = () => {
    if (!email.trim()) return "Email address is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Please enter a valid email address.";
    return "";
  };

  const handleEmailCheck = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    const validationError = validateEmail();
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }

    setIsSubmitting(true);
    const result = await checkForgotPasswordEmail(email.trim());

    if (result.error) {
      setIsSubmitting(false);
      setError(result.error);
      toast.error(result.error);
      return;
    }

    const otpResult = await sendForgotPasswordOtp(email.trim());
    setIsSubmitting(false);
    if (otpResult.error) {
      setError(otpResult.error);
      toast.error(otpResult.error);
      return;
    }

    setOtp("");
    setDevOtp(otpResult.dev_otp && import.meta.env.DEV ? otpResult.dev_otp : "");
    setOtpStatus(otpResult.dev_otp ? "OTP generated in development mode. Check backend terminal/logs." : "OTP sent to your registered email.");
    setStep("otp");
    toast.success(otpResult.dev_otp ? "OTP generated in development mode." : "OTP sent to your registered email.");
  };

  const handleOtpVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter the 6-digit OTP code.");
      toast.error("Please enter the 6-digit OTP code.");
      return;
    }

    setIsSubmitting(true);
    const result = await verifyForgotPasswordOtp({ email: email.trim(), otp: otp.trim() });
    setIsSubmitting(false);

    if (result.error) {
      setError(result.error);
      toast.error(result.error);
      return;
    }

    toast.success("OTP verified. Enter your new password.");
    setStep("reset");
  };

  const handleResendOtp = async () => {
    setIsSubmitting(true);
    const result = await sendForgotPasswordOtp(email.trim());
    setIsSubmitting(false);

    if (result.error) {
      setError(result.error);
      toast.error(result.error);
      return;
    }

    setOtp("");
    setDevOtp(result.dev_otp && import.meta.env.DEV ? result.dev_otp : "");
    setOtpStatus(result.dev_otp ? "OTP generated in development mode. Check backend terminal/logs." : "OTP sent to your registered email.");
    setError("");
    toast.success(result.dev_otp ? "New OTP generated in development mode." : "New OTP sent to your registered email.");
  };

  const handlePasswordReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (passwords.password.length < 6) {
      setError("New password must be at least 6 characters.");
      toast.error("New password must be at least 6 characters.");
      return;
    }

    if (passwords.password !== passwords.confirmPassword) {
      setError("Confirm password must match the new password.");
      toast.error("Confirm password must match the new password.");
      return;
    }

    setIsSubmitting(true);
    const result = await resetForgotPassword({
      email: email.trim(),
      password: passwords.password,
    });
    setIsSubmitting(false);

    if (result.error) {
      setError(result.error);
      toast.error(result.error);
      return;
    }

    toast.success("Password reset successfully. Please sign in.");
    navigate("/login");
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
          <h1 className="text-3xl font-bold mb-2">Reset Password</h1>
          <p className="text-muted-foreground">Recover access to your VehicleAI account</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-border p-8 surface-card">
          <div className="mb-6 rounded-xl border border-primary/15 bg-primary/5 p-4 text-sm text-muted-foreground">
            OTP verification is enabled. The reset code will be sent to your registered email address.
          </div>

          {step === "email" && (
            <form onSubmit={handleEmailCheck} className="space-y-6" noValidate>
              <div>
                <label htmlFor="forgot-email" className="block mb-2 text-sm">Registered Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="email"
                    id="forgot-email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter registered email"
                    className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error ? "border-destructive/50" : "border-border"}`}
                    required
                  />
                </div>
              </div>

              {error && <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl p-3">{error}</p>}

              <button type="submit" disabled={isSubmitting} aria-label="Send password reset OTP" className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all shadow-md hover:shadow-lg interactive-button disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {isSubmitting && <span className="spinner" />}
                {isSubmitting ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleOtpVerify} className="space-y-6" noValidate>
              <div>
                <label htmlFor="reset-otp" className="block mb-2 text-sm">OTP Verification Code</label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    inputMode="numeric"
                    id="reset-otp"
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control tracking-[0.35em] ${error ? "border-destructive/50" : "border-border"}`}
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">OTP was generated for {email.trim()}.</p>
              </div>

              {otpStatus && !devOtp && (
                <div className="rounded-xl border border-primary/15 bg-primary/5 p-4 text-sm text-muted-foreground">
                  {otpStatus}
                </div>
              )}

              {devOtp && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
                  <p className="font-medium text-amber-700 dark:text-amber-300">{otpStatus}</p>
                  <p className="mt-2 font-mono text-xl tracking-[0.35em] text-foreground">{devOtp}</p>
                </div>
              )}

              {error && <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl p-3">{error}</p>}

              <button type="submit" disabled={isSubmitting} aria-label="Verify password reset OTP" className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all shadow-md hover:shadow-lg interactive-button disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {isSubmitting && <span className="spinner" />}
                {isSubmitting ? "Verifying OTP..." : "Verify OTP"}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button type="button" onClick={handleResendOtp} className="py-3 border border-border rounded-xl font-medium hover:bg-muted transition-all interactive-button">
                  Resend OTP
                </button>
                <button type="button" onClick={() => setStep("email")} className="py-3 border border-border rounded-xl font-medium hover:bg-muted transition-all interactive-button">
                  Change Email
                </button>
              </div>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={handlePasswordReset} className="space-y-6" noValidate>
              <div>
                <label htmlFor="reset-password" className="block mb-2 text-sm">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="password"
                    id="reset-password"
                    value={passwords.password}
                    onChange={(event) => setPasswords({ ...passwords, password: event.target.value })}
                    placeholder="Enter new password"
                    className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error ? "border-destructive/50" : "border-border"}`}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reset-confirm-password" className="block mb-2 text-sm">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="password"
                    id="reset-confirm-password"
                    value={passwords.confirmPassword}
                    onChange={(event) => setPasswords({ ...passwords, confirmPassword: event.target.value })}
                    placeholder="Confirm new password"
                    className={`w-full pl-12 pr-4 py-3 bg-input-background border rounded-xl focus:outline-none form-control ${error ? "border-destructive/50" : "border-border"}`}
                    required
                  />
                </div>
              </div>

              {error && <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl p-3">{error}</p>}

              <button type="submit" disabled={isSubmitting} aria-label="Reset VehicleAI password" className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all shadow-md hover:shadow-lg interactive-button disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {isSubmitting && <span className="spinner" />}
                {isSubmitting ? "Resetting Password..." : "Reset Password"}
              </button>

              <button type="button" onClick={() => setStep("otp")} className="w-full py-3 border border-border rounded-xl font-medium hover:bg-muted transition-all interactive-button">
                Back to OTP
              </button>
            </form>
          )}
        </div>

        <div className="text-center mt-6">
          <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
