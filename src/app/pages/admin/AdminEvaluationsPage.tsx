import { Link } from "react-router";
import { Eye, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteLocalReport, getDamageStatusForReport, getPaintStatusForReport, getSavedValuationHistory } from "../../../api/api";
import { toast } from "sonner";

function formatCurrency(value?: number) {
  return `Rs. ${Number(value || 0).toLocaleString()}`;
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleDateString() : new Date().toLocaleDateString();
}

export default function AdminEvaluationsPage() {
  const [evaluations, setEvaluations] = useState(() => getSavedValuationHistory());
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const handleDeleteEvaluation = (id: string) => {
    const confirmed = window.confirm("Delete this evaluation report?");
    if (!confirmed) return;
    setEvaluations(deleteLocalReport(id));
    toast.success("Report deleted successfully.");
  };

  useEffect(() => {
    const refreshEvaluations = async () => {
      setIsLoading(true);
      const localEvaluations = getSavedValuationHistory();
      setEvaluations(localEvaluations);
      setIsLoading(false);
    };

    refreshEvaluations();
    window.addEventListener("focus", refreshEvaluations);
    window.addEventListener("storage", refreshEvaluations);
    document.addEventListener("visibilitychange", refreshEvaluations);

    return () => {
      window.removeEventListener("focus", refreshEvaluations);
      window.removeEventListener("storage", refreshEvaluations);
      document.removeEventListener("visibilitychange", refreshEvaluations);
    };
  }, []);

  const filteredEvaluations = evaluations.filter((item) => {
    const searchableText = [
      item.id,
      item.report_id,
      item.user_name,
      item.brand,
      item.vehicle_model || item.model,
      item.yom,
    ].join(" ").toLowerCase();
    const matchesSearch = searchableText.includes(searchTerm.trim().toLowerCase());
    const matchesDate = !dateFilter || String(item.created_at || "").slice(0, 10) === dateFilter;
    const matchesStatus = statusFilter === "All Status" || String(item.status || "Completed") === statusFilter;
    return matchesSearch && matchesDate && matchesStatus;
  });

  const renderBadge = (value: string, tone: "blue" | "purple" | "green") => {
    const colors = {
      blue: "bg-blue-100 text-blue-700",
      purple: "bg-purple-100 text-purple-700",
      green: "bg-green-100 text-green-700",
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-lg text-sm whitespace-nowrap ${colors[tone]}`}>
        {value}
      </span>
    );
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold mb-1">All Vehicle Evaluations</h2>
        <p className="text-muted-foreground">Review all vehicle price predictions.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by vehicle/model/user"
            className="w-full pl-12 pr-4 py-3 bg-white border border-border rounded-xl focus:outline-none form-control"
          />
        </div>
        <input
          type="date"
          value={dateFilter}
          onChange={(event) => setDateFilter(event.target.value)}
          className="px-4 py-3 bg-white border border-border rounded-xl focus:outline-none form-control"
        />
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="px-4 py-3 bg-white border border-border rounded-xl focus:outline-none form-control"
        >
          <option>All Status</option>
          <option>Completed</option>
        </select>
      </div>
      <div className="bg-white rounded-2xl p-4 md:p-8 shadow-sm border border-border overflow-hidden surface-card">
        <div className="table-scroll">
        <table className="w-full min-w-[1180px]">
          <thead className="bg-muted">
            <tr>{["Evaluation ID", "User", "Vehicle", "Estimated Price", "Date", "Damage Status", "Paint Status", "Status", "Actions"].map((h) => <th key={h} className="px-4 py-3 text-left whitespace-nowrap">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading && (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-center text-muted-foreground">
                  <span className="inline-flex items-center gap-2"><span className="spinner text-primary" /> Loading evaluations...</span>
                </td>
              </tr>
            )}
            {!evaluations.length && (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-muted-foreground empty-state">
                  No saved evaluations yet. Create a client prediction first, then it will appear here.
                </td>
              </tr>
            )}
            {evaluations.length > 0 && !filteredEvaluations.length && (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-muted-foreground empty-state">
                  No evaluations match the selected filters.
                </td>
              </tr>
            )}
            {filteredEvaluations.map((item) => {
              const reportKey = item.report_code || item.report_id || item.id;

              return (
              <tr key={item.id || reportKey} className="hover:bg-muted/40 transition-colors">
                <td className="px-4 py-3 font-mono text-sm">{item.id}</td>
                <td className="px-4 py-3">{item.user_name || "User Account"}</td>
                <td className="px-4 py-3">{item.brand} {item.vehicle_model || item.model} {item.yom}</td>
                <td className="px-4 py-3 font-semibold text-primary">{formatCurrency(item.predicted_price_lkr)}</td>
                <td className="px-4 py-3">{formatDate(item.created_at)}</td>
                <td className="px-4 py-3">{renderBadge(getDamageStatusForReport(item), "blue")}</td>
                <td className="px-4 py-3">{renderBadge(getPaintStatusForReport(item), "purple")}</td>
                <td className="px-4 py-3">{renderBadge(item.status || "Completed", "green")}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <Link aria-label={`View report ${reportKey}`} to={`/admin/reports/${reportKey}`} className="inline-flex p-2 hover:bg-muted rounded-lg interactive-button"><Eye className="w-4 h-4" /></Link>
                  <button aria-label={`Delete evaluation ${item.id}`} onClick={() => handleDeleteEvaluation(reportKey)} className="p-2 hover:bg-destructive/10 rounded-lg interactive-button"><Trash2 className="w-4 h-4 text-destructive" /></button>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
