import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  Car,
  FileText,
  Camera,
  Menu,
  Bell,
  User,
  ChevronLeft,
  LogOut,
  Paintbrush,
} from "lucide-react";
import { useState } from "react";
import { getDamageStatusForReport, getPaintStatusForReport, getSavedValuationHistoryForUser } from "../../api/api";
import { clearClientAuthUser, getClientAuthUser, getClientDisplayName } from "../auth";

const menuItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/new-evaluation", label: "New Evaluation", icon: Car },
  { path: "/damage-analysis", label: "Damage Analysis", icon: Camera },
  { path: "/paint-analysis", label: "Paint Analysis", icon: Paintbrush },
  { path: "/reports", label: "Reports", icon: FileText },
  { path: "/profile", label: "Profile", icon: User },
];

export default function ClientLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const user = getClientAuthUser();
  const displayName = getClientDisplayName();
  const reports = getSavedValuationHistoryForUser(user);
  const latestReport = reports[0] || null;
  const notifications = [
    ...(latestReport ? [{
      id: "latest-report",
      title: "Latest valuation saved",
      detail: `${latestReport.brand} ${latestReport.vehicle_model || latestReport.model} - Rs. ${Number(latestReport.predicted_price_lkr || 0).toLocaleString()}`,
      to: `/reports/${latestReport.report_id || latestReport.id}`,
    }] : []),
    ...(latestReport && getDamageStatusForReport(latestReport) === "Not Analyzed" ? [{
      id: "damage-pending",
      title: "Damage analysis pending",
      detail: "Upload vehicle images to complete the damage section.",
      to: "/damage-analysis",
    }] : []),
    ...(latestReport && getPaintStatusForReport(latestReport) === "Not Analyzed" ? [{
      id: "paint-pending",
      title: "Paint analysis pending",
      detail: "Upload panel images to complete the paint section.",
      to: "/paint-analysis",
    }] : []),
  ];

  const handleLogout = () => {
    clearClientAuthUser();
    navigate("/login");
  };

  return (
    <div className="flex flex-col md:flex-row h-screen app-shell">
      <aside className={`bg-white/95 backdrop-blur border-r border-border transition-all duration-300 flex md:flex-col shadow-sm ${sidebarCollapsed ? "md:w-20" : "md:w-64"} w-full`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-border min-w-20">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
                <Car className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-lg text-foreground">VehicleAI</span>
            </div>
          )}
          <button aria-label="Toggle client sidebar" onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="hidden md:inline-flex p-2 hover:bg-muted rounded-lg transition-colors interactive-button">
            {sidebarCollapsed ? <Menu className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 p-3 md:p-4 flex md:block gap-2 md:space-y-2 overflow-x-auto">
          {menuItems.map((item) => {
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
          <button aria-label="Logout from client account" onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-all interactive-button">
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white/95 backdrop-blur border-b border-border flex items-center justify-between px-4 md:px-8">
          <h1 className="text-xl font-semibold text-foreground">
            {menuItems.find((item) => item.path === location.pathname)?.label || "Dashboard"}
          </h1>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                aria-label="View notifications"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((open) => !open)}
                className="relative p-2 hover:bg-muted rounded-lg transition-colors interactive-button"
              >
                <Bell className="w-5 h-5 text-muted-foreground" />
                {!!notifications.length && <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full"></span>}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] bg-popover border border-border rounded-xl shadow-xl z-50 overflow-hidden surface-card">
                  <div className="px-4 py-3 border-b border-border">
                    <p className="font-semibold">Notifications</p>
                    <p className="text-xs text-muted-foreground">Your latest report activity</p>
                  </div>
                  <div className="max-h-80 overflow-auto">
                    {!notifications.length ? (
                      <div className="px-4 py-6 text-sm text-muted-foreground text-center">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((item) => (
                        <Link
                          key={item.id}
                          to={item.to}
                          onClick={() => setNotificationsOpen(false)}
                          className="block px-4 py-3 hover:bg-muted transition-colors"
                        >
                          <p className="text-sm font-medium">{item.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">{item.detail}</p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <Link to="/profile" className="flex items-center gap-3 px-3 py-2 hover:bg-muted rounded-lg transition-colors interactive-button">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div className="text-sm hidden sm:block">
                <div className="font-medium">{displayName}</div>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
