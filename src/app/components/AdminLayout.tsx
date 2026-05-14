import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { BarChart3, Car, ChevronLeft, Database, FileText, LayoutDashboard, LogOut, Menu, Settings, Shield, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { clearAdminAuthUser } from "../auth";
import { addOverlayEscapeCleanup, cleanupBlockingOverlaysSoon } from "../overlayCleanup";

const adminItems = [
  { path: "/admin/dashboard", label: "Admin Dashboard", icon: LayoutDashboard },
  { path: "/admin/users", label: "User Management", icon: Users },
  { path: "/admin/evaluations", label: "All Evaluations", icon: Car },
  { path: "/admin/reports", label: "Reports Management", icon: FileText },
  { path: "/admin/model-performance", label: "Model Performance", icon: BarChart3 },
  { path: "/admin/dataset", label: "Dataset Management", icon: Database },
  { path: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    cleanupBlockingOverlaysSoon();
  }, [location.pathname]);

  useEffect(() => addOverlayEscapeCleanup(), []);

  const handleLogout = () => {
    cleanupBlockingOverlaysSoon();
    clearAdminAuthUser();
    navigate("/admin/login");
  };

  return (
    <div className="flex flex-col md:flex-row h-screen app-shell">
      <aside className={`bg-white/95 backdrop-blur border-r border-border transition-all duration-300 flex md:flex-col shadow-sm ${sidebarCollapsed ? "md:w-20" : "md:w-72"} w-full`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-border min-w-20">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-lg text-foreground">VehicleAI Admin</span>
            </div>
          )}
          <button aria-label="Toggle admin sidebar" onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="hidden md:inline-flex p-2 hover:bg-muted rounded-lg transition-colors interactive-button">
            {sidebarCollapsed ? <Menu className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 p-3 md:p-4 flex md:block gap-2 md:space-y-2 overflow-x-auto">
          {adminItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all interactive-button whitespace-nowrap ${
                  isActive ? "bg-primary text-white shadow-md shadow-primary/20" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className={`${sidebarCollapsed ? "md:hidden" : ""}`}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:block p-4 border-t border-border">
          <button aria-label="Logout from admin account" onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-all interactive-button">
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white/95 backdrop-blur border-b border-border flex items-center justify-between px-4 md:px-8">
          <h1 className="text-xl font-semibold text-foreground">
            {adminItems.find((item) => item.path === location.pathname)?.label || "Admin Dashboard"}
          </h1>
          <Link to="/admin/settings" className="flex items-center gap-3 px-3 py-2 hover:bg-muted rounded-lg transition-colors interactive-button">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <div className="text-sm hidden sm:block">
              <div className="font-medium">Admin Account</div>
            </div>
          </Link>
        </header>

        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
