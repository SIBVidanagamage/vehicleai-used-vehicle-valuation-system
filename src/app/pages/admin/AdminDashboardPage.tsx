import { BarChart3, Database, FileText, TrendingUp, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getSavedUsers, getSavedValuationHistory } from "../../../api/api";

function formatCurrency(value?: number) {
  return `Rs. ${Number(value || 0).toLocaleString()}`;
}

function getMonthlyCounts(reports: any[]) {
  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const counts = new Map<string, { month: string; evaluations: number; reports: number }>();

  reports.forEach((report) => {
    const date = report.created_at ? new Date(report.created_at) : new Date();
    const month = monthLabels[date.getMonth()] || "Unknown";
    const current = counts.get(month) || { month, evaluations: 0, reports: 0 };
    current.evaluations += 1;
    current.reports += 1;
    counts.set(month, current);
  });

  return Array.from(counts.values()).slice(-6);
}

export default function AdminDashboardPage() {
  const users = getSavedUsers();
  const reports = getSavedValuationHistory();
  const clientUsers = users.filter((user) => user.role === "client");
  const volumeData = getMonthlyCounts(reports);
  const latestEvaluations = reports.slice(0, 5);

  const cards = [
    { title: "Total Users", value: String(clientUsers.length), icon: Users, color: "bg-blue-500" },
    { title: "Total Evaluations", value: String(reports.length), icon: TrendingUp, color: "bg-green-500" },
    { title: "Total Reports", value: String(reports.length), icon: FileText, color: "bg-cyan-500" },
    { title: "Model Accuracy", value: "87.6%", icon: BarChart3, color: "bg-purple-500" },
  ];

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold mb-1">Admin Dashboard</h2>
        <p className="text-muted-foreground">System overview for VehicleAI platform management.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-2xl p-6 shadow-sm border border-border surface-card">
              <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <p className="text-sm text-muted-foreground">{card.title}</p>
              <p className="text-3xl font-bold mt-1">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
          <h3 className="text-xl font-semibold mb-1">Evaluation Volume</h3>
          <p className="text-sm text-muted-foreground mb-6">Counts from saved valuation history</p>
          {volumeData.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={volumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="evaluations" fill="#1E3A8A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[260px] flex items-center justify-center text-muted-foreground border border-border rounded-xl bg-muted/30">
              No evaluations saved yet.
            </div>
          )}
        </div>

        <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl p-6 md:p-8 border border-primary/20 surface-card">
          <Database className="w-10 h-10 text-primary mb-4" />
          <h3 className="text-xl font-semibold mb-3">Model Status</h3>
          <p className="text-muted-foreground mb-4">Random Forest price model and YOLOv8 paint detector are configured for VehicleAI reports.</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Price Dataset</span><span className="font-semibold">9,788 records</span></div>
            <div className="flex justify-between"><span>Paint Dataset</span><span className="font-semibold">456 images</span></div>
            <div className="flex justify-between"><span>MAE</span><span className="font-semibold">Rs. 492,425</span></div>
            <div className="flex justify-between"><span>RMSE</span><span className="font-semibold">Rs. 1,489,883</span></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-border surface-card">
        <h3 className="text-xl font-semibold mb-6">Latest Evaluations</h3>
        <div className="overflow-hidden rounded-xl border border-border table-scroll">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Vehicle</th>
                <th className="px-4 py-3 text-left">Estimated Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {!latestEvaluations.length && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">
                    No evaluations saved yet.
                  </td>
                </tr>
              )}
              {latestEvaluations.map((item) => (
                <tr key={item.id || item.report_id}>
                  <td className="px-4 py-3 font-mono text-sm">{item.id}</td>
                  <td className="px-4 py-3">{item.user_name}</td>
                  <td className="px-4 py-3">{item.brand} {item.vehicle_model || item.model} {item.yom}</td>
                  <td className="px-4 py-3 font-semibold text-primary">{formatCurrency(item.predicted_price_lkr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
