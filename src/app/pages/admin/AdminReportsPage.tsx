import { Link } from "react-router";
import { Eye, Printer, Trash2 } from "lucide-react";
import { deleteLocalReport, getDamageStatusForReport, getPaintStatusForReport, getSavedValuationHistory } from "../../../api/api";
import { toast } from "sonner";
import { useState } from "react";

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleDateString() : new Date().toLocaleDateString();
}

export default function AdminReportsPage() {
  const [list, setList] = useState(() => getSavedValuationHistory());

  const handleDeleteReport = (id: string) => {
    const confirmed = window.confirm("Delete this report?");
    if (!confirmed) return;
    setList(deleteLocalReport(id));
    toast.success("Report deleted successfully.");
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold mb-1">Reports Management</h2>
        <p className="text-muted-foreground">Manage generated vehicle valuation reports.</p>
      </div>
      <div className="bg-white rounded-2xl p-4 md:p-8 shadow-sm border border-border overflow-hidden surface-card">
        <div className="table-scroll">
        <table className="w-full min-w-[1180px]">
          <thead className="bg-muted">
            <tr>{["Report ID", "Evaluation ID", "User", "Vehicle", "Generated Date", "Damage Status", "Paint Status", "Status", "Actions"].map((h) => <th key={h} className="px-4 py-3 text-left whitespace-nowrap">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            {!list.length && (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-muted-foreground empty-state">
                  No saved reports yet. Saved client predictions will appear here.
                </td>
              </tr>
            )}
            {list.map((report) => {
              const reportKey = report.report_code || report.report_id || report.id;

              return (
              <tr key={reportKey} className="hover:bg-muted/40 transition-colors">
                <td className="px-4 py-3 font-mono text-sm whitespace-nowrap">{report.report_code || report.report_id}</td>
                <td className="px-4 py-3">{report.id}</td>
                <td className="px-4 py-3">{report.user_name || "User Account"}</td>
                <td className="px-4 py-3">{report.brand} {report.vehicle_model || report.model} {report.yom}</td>
                <td className="px-4 py-3">{formatDate(report.created_at)}</td>
                <td className="px-4 py-3"><span className="inline-flex px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm whitespace-nowrap">{getDamageStatusForReport(report)}</span></td>
                <td className="px-4 py-3"><span className="inline-flex px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-sm whitespace-nowrap">{getPaintStatusForReport(report)}</span></td>
                <td className="px-4 py-3"><span className="inline-flex px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm whitespace-nowrap">{report.status || "Completed"}</span></td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <Link aria-label={`View report ${reportKey}`} to={`/admin/reports/${reportKey}`} className="inline-flex p-2 hover:bg-muted rounded-lg interactive-button"><Eye className="w-4 h-4" /></Link>
                  <Link aria-label={`Print report ${reportKey}`} to={`/admin/reports/${reportKey}?print=1`} className="inline-flex p-2 hover:bg-muted rounded-lg interactive-button"><Printer className="w-4 h-4" /></Link>
                  <button aria-label={`Delete report ${reportKey}`} onClick={() => handleDeleteReport(reportKey)} className="p-2 hover:bg-destructive/10 rounded-lg interactive-button"><Trash2 className="w-4 h-4 text-destructive" /></button>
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
