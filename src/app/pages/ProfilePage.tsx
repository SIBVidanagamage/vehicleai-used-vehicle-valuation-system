import { Mail, Phone, Save, Shield, User } from "lucide-react";
import { useState } from "react";
import { getClientAuthUser, setClientAuthUser } from "../auth";
import { getLocalUsers, saveLocalUser } from "../../api/api";
import { toast } from "sonner";

export default function ProfilePage() {
  const user = getClientAuthUser();
  const [formData, setFormData] = useState({
    name: user?.name || "User Account",
    email: user?.email || "user@vehicleai.com",
    phone: user?.phone || "+94 77 123 4567",
    password: "",
    confirmPassword: "",
  });

  const handleSave = () => {
    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();

    if (!name || !email || !phone) {
      toast.error("Name, email, and phone number are required.");
      return;
    }

    if (formData.password || formData.confirmPassword) {
      if (formData.password.length < 6) {
        toast.error("New password must be at least 6 characters.");
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        toast.error("Confirm password must match the new password.");
        return;
      }
    }

    const existingUser = getLocalUsers().find((item) => item.email === user?.email);
    const updatedUser = saveLocalUser({
      ...(existingUser || user || {}),
      name,
      email,
      phone,
      role: "client",
      password: formData.password || existingUser?.password,
    });

    setClientAuthUser({
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: "client",
    }, true);

    setFormData((current) => ({ ...current, password: "", confirmPassword: "" }));
    toast.success(formData.password ? "Profile and password updated." : "Profile changes saved locally.");
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold mb-1">Profile</h2>
        <p className="text-muted-foreground">Manage your account information and contact details.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
            <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <User className="w-12 h-12 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">{formData.name}</h3>
            <p className="text-sm text-muted-foreground mt-1">{formData.email}</p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Mail className="w-4 h-4 text-primary" />
              <span>{formData.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Phone className="w-4 h-4 text-primary" />
              <span>{formData.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Shield className="w-4 h-4 text-primary" />
              <span>Account verified</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
          <h3 className="text-xl font-semibold mb-6">Account Details</h3>

          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-sm">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                    className="w-full pl-12 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none form-control"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(event) => setFormData({ ...formData, email: event.target.value })}
                    className="w-full pl-12 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none form-control"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(event) => setFormData({ ...formData, phone: event.target.value })}
                  className="w-full pl-12 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none form-control"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm">Account Type</label>
              <div className="relative">
                <Shield className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  defaultValue="Client"
                  readOnly
                  className="w-full pl-12 pr-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <h4 className="font-semibold mb-4">Change Password</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="password"
                  placeholder="New password"
                  value={formData.password}
                  onChange={(event) => setFormData({ ...formData, password: event.target.value })}
                  className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none form-control"
                />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={formData.confirmPassword}
                  onChange={(event) => setFormData({ ...formData, confirmPassword: event.target.value })}
                  className="w-full px-4 py-3 bg-input-background border border-border rounded-xl focus:outline-none form-control"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all shadow-md hover:shadow-lg interactive-button"
            >
              <Save className="w-5 h-5" />
              Save Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
