import { Link } from "react-router";
import { Camera, Car, Eye, FileText, Paintbrush, Plus, User } from "lucide-react";
import { getDamageStatusForReport, getPaintStatusForReport, getSavedValuationHistoryForUser } from "../../api/api";
import { getClientAuthUser } from "../auth";

function formatCurrency(value?: number) {
  return `Rs. ${Number(value || 0).toLocaleString()}`;
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleDateString() : "-";
}

export default function DashboardPage() {
  const user = getClientAuthUser();
  const reports = getSavedValuationHistoryForUser(user);
  const latestReport = reports[0] || null;
  const completedReports = reports.filter((report) => report.status === "Completed" || !report.status);

  const summaryCards = [
    {
      title: "My Saved Reports",
      value: String(completedReports.length),
      detail: "Completed valuations",
      icon: FileText,
      color: "bg-blue-500",
    },
    {
      title: "Latest Valuation",
      value: latestReport ? formatCurrency(latestReport.predicted_price_lkr) : "-",
      detail: latestReport ? `${latestReport.brand} ${latestReport.vehicle_model || latestReport.model}` : "No valuation yet",
      icon: Car,
      color: "bg-green-500",
    },
    {
      title: "Damage Status",
      value: latestReport ? getDamageStatusForReport(latestReport) : "-",
      detail: "Latest report",
      icon: Camera,
      color: "bg-purple-500",
    },
    {
      title: "Paint Status",
      value: latestReport ? getPaintStatusForReport(latestReport) : "-",
      detail: "Latest report",
      icon: Paintbrush,
      color: "bg-cyan-500",
    },
  ];

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold mb-1">Welcome back, {user?.name || "User"}!</h2>
        <p className="text-muted-foreground">Manage your vehicle valuations, reports, and optional image analysis.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-2xl p-6 shadow-sm border border-border surface-card">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold mb-1 break-words">{card.value}</h3>
              <p className="text-sm text-muted-foreground">{card.title}</p>
              <p className="text-xs text-muted-foreground mt-2">{card.detail}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Link
          to="/new-evaluation"
          className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-6 md:p-8 shadow-lg hover:shadow-xl transition-all text-white group interactive-button"
        >
          <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-4">
            <Plus className="w-7 h-7" />
          </div>
          <h3 className="text-2xl font-semibold mb-2">Start New Evaluation</h3>
          <p className="text-white/90">Create a used vehicle price estimate</p>
          <div className="mt-4 inline-flex items-center gap-2 text-sm font-medium group-hover:gap-3 transition-all">
            Get Started
          </div>
        </Link>

        <Link
          to="/reports"
          className="bg-gradient-to-br from-secondary to-secondary/80 rounded-2xl p-6 md:p-8 shadow-lg hover:shadow-xl transition-all text-white group interactive-button"
        >
          <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-4">
            <Eye className="w-7 h-7" />
          </div>
          <h3 className="text-2xl font-semibold mb-2">View Reports</h3>
          <p className="text-white/90">Open your saved valuation history</p>
          <div className="mt-4 inline-flex items-center gap-2 text-sm font-medium group-hover:gap-3 transition-all">
            View All
          </div>
        </Link>

        <Link
          to="/profile"
          className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card hover:bg-muted/30 transition-all interactive-button"
        >
          <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
            <User className="w-7 h-7 text-primary" />
          </div>
          <h3 className="text-2xl font-semibold mb-2">Profile</h3>
          <p className="text-muted-foreground">Update your contact details and password</p>
        </Link>
      </div>

      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-semibold mb-1">Recent Reports</h3>
            <p className="text-sm text-muted-foreground">Your latest saved vehicle valuations.</p>
          </div>
          <Link to="/reports" className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl hover:bg-primary/90 interactive-button">
            <Eye className="w-4 h-4" />
            View All
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border border-border table-scroll">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                {["Report ID", "Vehicle", "Estimated Price", "Damage", "Paint", "Date"].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-left font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {!reports.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                    No saved reports yet. Start a new vehicle evaluation to create your first report.
                  </td>
                </tr>
              )}
              {reports.slice(0, 5).map((report) => (
                <tr key={report.report_id || report.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-sm">{report.report_code || report.report_id}</td>
                  <td className="px-4 py-3">{report.brand} {report.vehicle_model || report.model} {report.yom}</td>
                  <td className="px-4 py-3 font-semibold text-primary">{formatCurrency(report.predicted_price_lkr)}</td>
                  <td className="px-4 py-3">{getDamageStatusForReport(report)}</td>
                  <td className="px-4 py-3">{getPaintStatusForReport(report)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(report.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
