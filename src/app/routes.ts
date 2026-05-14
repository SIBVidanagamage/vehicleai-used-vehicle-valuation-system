import React from "react";
import { createBrowserRouter } from "react-router";
import CoverPage from "./pages/CoverPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import DashboardPage from "./pages/DashboardPage";
import VehicleInputPage from "./pages/VehicleInputPage";
import ResultsPage from "./pages/ResultsPage";
import ReportPage from "./pages/ReportPage";
import DamageAnalysisPage from "./pages/DamageAnalysisPage";
import PaintAnalysisPage from "./pages/PaintAnalysisPage";
import ModelPerformancePage from "./pages/ModelPerformancePage";
import ProfilePage from "./pages/ProfilePage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminEvaluationsPage from "./pages/admin/AdminEvaluationsPage";
import AdminReportsPage from "./pages/admin/AdminReportsPage";
import AdminModelPerformancePage from "./pages/admin/AdminModelPerformancePage";
import AdminDatasetPage from "./pages/admin/AdminDatasetPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";
import ClientLayout from "./components/ClientLayout";
import AdminLayout from "./components/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";

export const router = createBrowserRouter([
  { path: "/", Component: CoverPage },
  { path: "/login", Component: LoginPage },
  { path: "/register", Component: RegisterPage },
  { path: "/forgot-password", Component: ForgotPasswordPage },
  { path: "/admin/login", Component: AdminLoginPage },
  {
    element: React.createElement(ProtectedRoute, { role: "client" }),
    children: [
      {
        Component: ClientLayout,
        children: [
          { path: "/dashboard", Component: DashboardPage },
          { path: "/new-evaluation", Component: VehicleInputPage },
          { path: "/prediction-result", Component: ResultsPage },
          { path: "/damage-analysis", Component: DamageAnalysisPage },
          { path: "/paint-analysis", Component: PaintAnalysisPage },
          { path: "/reports", Component: ReportPage },
          { path: "/reports/:id", Component: ReportPage },
          { path: "/profile", Component: ProfilePage },
        ],
      },
    ],
  },
  {
    element: React.createElement(ProtectedRoute, { role: "admin" }),
    children: [
      {
        Component: AdminLayout,
        children: [
          { path: "/admin/dashboard", Component: AdminDashboardPage },
          { path: "/admin/users", Component: AdminUsersPage },
          { path: "/admin/evaluations", Component: AdminEvaluationsPage },
          { path: "/admin/reports", Component: AdminReportsPage },
          { path: "/admin/reports/:id", Component: ReportPage },
          { path: "/admin/model-performance", Component: AdminModelPerformancePage },
          { path: "/admin/dataset", Component: AdminDatasetPage },
          { path: "/admin/settings", Component: AdminSettingsPage },
        ],
      },
    ],
  },
]);
