import { Link, useLocation, useParams } from "react-router";
import { Calendar, Download, Eye, FileText, Printer, Share2, User } from "lucide-react";
import { getLocalReport, getSavedValuationHistory, getSavedValuationHistoryForUser } from "../../api/api";
import { getAdminAuthUser, getClientAuthUser } from "../auth";
import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { toast } from "sonner";

function formatCurrency(value?: number) {
  return `Rs. ${Number(value || 0).toLocaleString()}`;
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleDateString() : new Date().toLocaleDateString();
}

function sanitizePdfClone(element: HTMLElement) {
  const clone = element.cloneNode(true) as HTMLElement;
  const setImportant = (node: HTMLElement, property: string, value: string) => {
    node.style.setProperty(property, value, "important");
  };

  clone.classList.add("pdf-export-clone");
  setImportant(clone, "position", "fixed");
  setImportant(clone, "left", "-10000px");
  setImportant(clone, "top", "0");
  setImportant(clone, "width", `${Math.max(840, element.offsetWidth)}px`);
  setImportant(clone, "background", "#ffffff");
  setImportant(clone, "background-color", "#ffffff");
  setImportant(clone, "color", "#111827");
  setImportant(clone, "box-shadow", "none");
  setImportant(clone, "border-color", "#e5e7eb");
  setImportant(clone, "font-size", "14px");
  setImportant(clone, "line-height", "1.45");

  const nodes = [clone, ...Array.from(clone.querySelectorAll<HTMLElement>("*"))];

  nodes.forEach((node) => {
    const className = String(node.className || "");
    const isHeader = !!node.closest(".bg-gradient-to-r");
    const isPricePanel = className.includes("bg-primary/5");
    const isMutedPanel =
      className.includes("bg-muted") ||
      className.includes("bg-white") ||
      className.includes("surface-card");

    setImportant(node, "border-color", "#d8dee9");
    setImportant(node, "box-shadow", "none");
    setImportant(node, "text-shadow", "none");
    setImportant(node, "filter", "none");

    if (isHeader) {
      setImportant(node, "color", "#ffffff");
      if (className.includes("bg-gradient-to-r") || className.includes("from-primary")) {
        setImportant(node, "background", "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)");
        setImportant(node, "background-color", "#1d4ed8");
      }
      if (className.includes("bg-white/20")) {
        setImportant(node, "background", "rgba(255, 255, 255, 0.18)");
        setImportant(node, "background-color", "rgba(255, 255, 255, 0.18)");
        setImportant(node, "border-color", "rgba(255, 255, 255, 0.28)");
      }
      return;
    }

    setImportant(node, "color", "#111827");

    if (className.includes("text-muted-foreground")) {
      setImportant(node, "color", "#64748b");
    }

    if (className.includes("text-primary")) {
      setImportant(node, "color", "#2563eb");
    }

    if (isPricePanel) {
      setImportant(node, "background", "#eff6ff");
      setImportant(node, "background-color", "#eff6ff");
      setImportant(node, "border-color", "#bfdbfe");
      return;
    }

    if (isMutedPanel) {
      setImportant(node, "background", "#f8fafc");
      setImportant(node, "background-color", "#f8fafc");
    }

    if (className.includes("bg-white") && !className.includes("bg-white/")) {
      setImportant(node, "background", "#ffffff");
      setImportant(node, "background-color", "#ffffff");
    }
  });

  return clone;
}

function getPdfPageCuts(clone: HTMLElement, canvas: HTMLCanvasElement, pagePixelHeight: number) {
  const scale = canvas.width / clone.offsetWidth;
  const totalHeight = canvas.height;
  const avoidRanges = Array.from(clone.querySelectorAll<HTMLElement>(".report-avoid-break, .report-footer"))
    .map((section) => ({
      start: Math.max(0, Math.round(section.offsetTop * scale)),
      end: Math.min(totalHeight, Math.round((section.offsetTop + section.offsetHeight) * scale)),
    }))
    .filter((range) => range.end > range.start);
  const cuts = [0];
  const minPageHeight = pagePixelHeight * 0.72;

  while (cuts[cuts.length - 1] < totalHeight) {
    const pageStart = cuts[cuts.length - 1];
    let proposedCut = Math.min(pageStart + pagePixelHeight, totalHeight);

    if (proposedCut >= totalHeight) {
      cuts.push(totalHeight);
      break;
    }

    const crossingRange = avoidRanges.find((range) => proposedCut > range.start && proposedCut < range.end);
    if (crossingRange) {
      const cutBeforeSection = crossingRange.start;
      const cutAfterSection = crossingRange.end;

      if (cutBeforeSection - pageStart >= minPageHeight) {
        proposedCut = cutBeforeSection;
      } else if (cutAfterSection - pageStart <= pagePixelHeight) {
        proposedCut = cutAfterSection;
      }
    }

    if (proposedCut <= pageStart + 24) {
      proposedCut = Math.min(pageStart + pagePixelHeight, totalHeight);
    }

    cuts.push(proposedCut);
  }

  return cuts;
}

function addCanvasSliceToPdf(pdf: jsPDF, sourceCanvas: HTMLCanvasElement, startY: number, endY: number, margin: number, pageWidth: number) {
  const sliceHeight = Math.max(1, endY - startY);
  const pageCanvas = document.createElement("canvas");
  pageCanvas.width = sourceCanvas.width;
  pageCanvas.height = sliceHeight;

  const context = pageCanvas.getContext("2d");
  if (!context) return;

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
  context.drawImage(
    sourceCanvas,
    0,
    startY,
    sourceCanvas.width,
    sliceHeight,
    0,
    0,
    sourceCanvas.width,
    sliceHeight,
  );

  const imgWidth = pageWidth - margin * 2;
  const imgHeight = (sliceHeight * imgWidth) / sourceCanvas.width;
  pdf.addImage(pageCanvas.toDataURL("image/png"), "PNG", margin, margin, imgWidth, imgHeight);
}

export default function ReportPage() {
  const { id } = useParams();
  const location = useLocation();
  const reportRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const isAdmin = location.pathname.startsWith("/admin") && !!getAdminAuthUser();
  const clientUser = getClientAuthUser();
  const reports = isAdmin ? getSavedValuationHistory() : getSavedValuationHistoryForUser(clientUser);
  const reportBasePath = isAdmin ? "/admin/reports" : "/reports";

  useEffect(() => {
    if (new URLSearchParams(location.search).get("print") === "1") {
      window.setTimeout(() => window.print(), 350);
    }
  }, [location.search]);

  if (!id) {
    const list = reports;

    return (
      <div className="p-4 md:p-8 space-y-8">
        <div>
          <h2 className="text-2xl font-semibold mb-1">Vehicle Valuation Reports</h2>
          <p className="text-muted-foreground">Saved AI-generated used vehicle market price estimation reports.</p>
        </div>

        <div className="bg-white rounded-2xl p-4 md:p-8 shadow-sm border border-border overflow-hidden surface-card">
          <div className="table-scroll">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                {["Report ID", "Vehicle", "Estimated Price", "Generated Date", "Status", "Actions"].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-left font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {!list.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground empty-state">
                    <FileText className="w-10 h-10 mx-auto mb-3 text-primary/40" />
                    No saved valuation reports yet. Create a new prediction and it will appear here.
                  </td>
                </tr>
              )}
              {list.map((report) => (
                <tr key={report.report_id || report.id} className="hover:bg-muted/40 transition-colors">
                  <td className="px-4 py-3 font-mono text-sm">{report.report_code || report.report_id}</td>
                  <td className="px-4 py-3">{report.brand} {report.vehicle_model || report.model} {report.yom}</td>
                  <td className="px-4 py-3 font-semibold text-primary">{formatCurrency(report.predicted_price_lkr)}</td>
                  <td className="px-4 py-3">{formatDate(report.created_at)}</td>
                  <td className="px-4 py-3">
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm">{report.status || "Completed"}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`${reportBasePath}/${report.report_id || report.id}`}
                      className="inline-flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 interactive-button"
                    >
                      <Eye className="w-4 h-4" />
                      View Report
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    );
  }

  const report = getLocalReport(id, isAdmin ? undefined : clientUser);

  if (!report) {
    return (
      <div className="p-4 md:p-8">
        <div className="bg-white rounded-2xl p-10 shadow-sm border border-border text-center surface-card">
          <h2 className="text-2xl font-semibold mb-2">Report Not Found</h2>
          <p className="text-muted-foreground mb-6">This report is not available in saved prediction history.</p>
          <Link to={reportBasePath} className="inline-flex px-5 py-3 bg-primary text-white rounded-xl hover:bg-primary/90 interactive-button">
            Back to Reports
          </Link>
        </div>
      </div>
    );
  }

  const reportDate = formatDate(report.created_at);
  const reportId = report.report_code || report.report_id || id;
  const generatedBy = report.user_name || "User Account";
  const damageAnalysis = report.damage_analysis;
  const paintAnalysis = report.paint_analysis;
  const damageConfidence = Number(damageAnalysis?.confidence ?? damageAnalysis?.ai_prediction?.confidence);
  const damageConfidenceLabel = Number.isFinite(damageConfidence) ? `${damageConfidence.toFixed(2)}%` : "Not Available";

  const handleDownloadPdf = async () => {
    if (!reportRef.current) return;

    setIsDownloading(true);
    let clone: HTMLElement | null = null;
    try {
      clone = sanitizePdfClone(reportRef.current);
      document.body.appendChild(clone);

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const imgWidth = pageWidth - margin * 2;
      const pagePixelHeight = Math.floor(((pageHeight - margin * 2) * canvas.width) / imgWidth);
      const pageCuts = getPdfPageCuts(clone, canvas, pagePixelHeight);

      pageCuts.slice(0, -1).forEach((startY, index) => {
        if (index > 0) {
          pdf.addPage();
        }
        addCanvasSliceToPdf(pdf, canvas, startY, pageCuts[index + 1], margin, pageWidth);
      });

      if (pageCuts.length <= 1) {
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        pdf.addImage(imgData, "PNG", margin, margin, imgWidth, imgHeight);
      }

      while (pdf.getNumberOfPages() > 1) {
        const lastPage = pdf.getNumberOfPages();
        pdf.setPage(lastPage);
        const pageHasContent = lastPage <= pageCuts.length - 1;
        if (pageHasContent) break;
        pdf.deletePage(lastPage);
      }

      if (pdf.getNumberOfPages() === 0) {
        pdf.addPage();
        pdf.addImage(imgData, "PNG", margin, margin, imgWidth, (canvas.height * imgWidth) / canvas.width);
      }

      const safeReportId = String(reportId).replace(/[^a-zA-Z0-9_-]/g, "_");
      pdf.save(`VehicleAI_Report_${safeReportId}.pdf`);
      toast.success("PDF downloaded successfully.");
    } catch (error) {
      console.error("PDF generation failed, opening print dialog instead.", error);
      toast.error("PDF capture failed. Opening print dialog instead.");
      window.print();
    } finally {
      clone?.remove();
      setIsDownloading(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-semibold mb-1">Vehicle Valuation Report</h2>
            <p className="text-muted-foreground">AI-generated used vehicle market price estimation report.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button aria-label="Print valuation report" onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-xl hover:bg-muted transition-colors interactive-button">
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button aria-label="Share valuation report" onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success("Report link copied."); }} className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-xl hover:bg-muted transition-colors interactive-button">
              <Share2 className="w-4 h-4" />
              Share
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              aria-label="Download valuation report as PDF"
              className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-70 disabled:cursor-not-allowed interactive-button"
            >
              {isDownloading ? <span className="spinner" /> : <Download className="w-4 h-4" />}
              {isDownloading ? "Preparing PDF..." : "Download PDF"}
            </button>
          </div>
        </div>

        <div id="vehicleai-report-content" ref={reportRef} className="vehicleai-report bg-white rounded-2xl shadow-xl border border-border overflow-hidden surface-card">
          <div className="report-avoid-break bg-gradient-to-r from-primary to-primary/80 p-8 text-white">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-2">VehicleAI</h1>
                <p className="text-white/90">Used Vehicle Price Valuation Report</p>
              </div>
              <div className="text-right">
                <div className="bg-white/20 px-4 py-2 rounded-lg backdrop-blur-sm">
                  <p className="text-xs text-white/80 mb-1">Report ID</p>
                  <p className="font-mono font-semibold">{reportId}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-white/80" />
                <div>
                  <p className="text-white/70 text-xs">Report Date</p>
                  <p className="font-medium">{reportDate}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-white/80" />
                <div>
                  <p className="text-white/70 text-xs">Generated by</p>
                  <p className="font-medium">{generatedBy}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-white/80" />
                <div>
                  <p className="text-white/70 text-xs">Status</p>
                  <p className="font-medium">{report.status || "Completed"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-8">
            <section className="report-section report-avoid-break">
              <h2 className="text-xl font-semibold mb-4 pb-2 border-b border-border">1. Vehicle Summary</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  {[
                    ["Brand:", report.brand],
                    ["Model:", report.vehicle_model || report.model],
                    ["Year:", report.yom],
                    ["Mileage:", `${Number(report.mileage_km || 0).toLocaleString()} km`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex">
                      <span className="text-muted-foreground w-40">{label}</span>
                      <span className="font-medium">{value}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  {[
                    ["Fuel Type:", report.fuel_type],
                    ["Engine Capacity:", `${report.engine_cc} cc`],
                    ["Transmission:", report.gear],
                    ["Condition:", report.condition],
                  ].map(([label, value]) => (
                    <div key={label} className="flex">
                      <span className="text-muted-foreground w-40">{label}</span>
                      <span className="font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="report-section report-avoid-break">
              <h2 className="text-xl font-semibold mb-4 pb-2 border-b border-border">2. AI Estimated Price</h2>
              <div className="bg-primary/5 rounded-xl p-6 border border-primary/20">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Market Valuation</p>
                    <p className="text-4xl font-bold text-primary">{formatCurrency(report.predicted_price_lkr)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground mb-1">Confidence Score</p>
                    <p className="text-3xl font-bold text-primary">{report.confidence_score || 87.6}%</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between p-3 bg-white rounded-lg">
                    <span className="text-muted-foreground">Minimum Value:</span>
                    <span className="font-semibold">{formatCurrency(report.min_price_lkr)}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-white rounded-lg">
                    <span className="text-muted-foreground">Maximum Value:</span>
                    <span className="font-semibold">{formatCurrency(report.max_price_lkr)}</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="report-section report-avoid-break">
              <h2 className="text-xl font-semibold mb-4 pb-2 border-b border-border">3. Prediction Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {[
                  ["Model Used:", report.model_used || report.model_name || report.prediction_model || "Random Forest Regressor"],
                  ["Training Dataset:", "9,788 Sri Lankan vehicle records"],
                  ["Market Region:", "Sri Lanka"],
                  ["Model Accuracy:", "87.6%"],
                  ["MAE:", "Rs. 492,425"],
                  ["RMSE:", "Rs. 1,489,883"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between p-4 bg-muted/40 rounded-xl">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="report-section report-avoid-break">
              <h2 className="text-xl font-semibold mb-4 pb-2 border-b border-border">4. Damage Analysis Summary</h2>
              {damageAnalysis ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {[
                      ["Damage Status:", damageAnalysis.damage_status],
                      ["Damaged Area:", damageAnalysis.damaged_area || "Uploaded exterior image area"],
                      ["Repair Cost Estimate:", damageAnalysis.repair_cost_estimate || "Manual estimate required"],
                      ["Vehicle Value Impact:", damageAnalysis.vehicle_value_impact || "Manual value adjustment required"],
                      ["AI Confidence:", damageConfidenceLabel],
                      ["Uploaded Images Count:", damageAnalysis.uploaded_images_count],
                      ["Recommendation:", damageAnalysis.recommendation],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4 p-4 bg-muted/40 rounded-xl">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="font-semibold text-right">{value}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-xs text-muted-foreground leading-relaxed bg-muted/30 rounded-xl p-3 border border-border">
                    AI Damage Classification: This result was generated using a trained deep learning image classification model.
                  </p>
                </>
              ) : (
                <div className="border border-border rounded-xl p-4 bg-muted/30 text-muted-foreground">
                  Damage analysis was not performed for this evaluation.
                </div>
              )}
            </section>

            <section className="report-section report-avoid-break">
              <h2 className="text-xl font-semibold mb-4 pb-2 border-b border-border">5. Paint / Repaint Analysis Summary</h2>
              {paintAnalysis ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {[
                      ["Paint Result:", paintAnalysis.paint_result],
                      ["Repaint Probability:", `${paintAnalysis.repaint_probability}%`],
                      ["Paint Uniformity Score:", `${paintAnalysis.paint_uniformity_score}%`],
                      ["Uploaded Images Count:", paintAnalysis.uploaded_images_count],
                      ["Detected Paint Issues:", paintAnalysis.detected_classes?.join(", ") || "No high-confidence YOLO issue detected"],
                      ["Suspected Panels:", paintAnalysis.suspected_panels?.join(", ") || "-"],
                      ["Recommendation:", paintAnalysis.recommendation],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4 p-4 bg-muted/40 rounded-xl">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="font-semibold text-right">{value}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-xs text-muted-foreground leading-relaxed bg-muted/30 rounded-xl p-3 border border-border">
                    {paintAnalysis.prototype_note || "Computer Vision Prototype: This result is generated by comparing uploaded panel image color and brightness values. Confirm with physical paint-depth inspection before final valuation."}
                  </p>
                </>
              ) : (
                <div className="border border-border rounded-xl p-4 bg-muted/30 text-muted-foreground">
                  Paint/repaint analysis was not performed for this evaluation.
                </div>
              )}
            </section>

            <section className="report-section report-avoid-break">
              <h2 className="text-xl font-semibold mb-4 pb-2 border-b border-border">6. Valuation Notes</h2>
              <div className="border border-border rounded-xl p-4 bg-muted/30">
                <p className="text-muted-foreground leading-relaxed">
                  This report combines machine learning based price estimation with AI-assisted damage and paint analysis. The estimated market value and image analysis results should be used as decision-support information and may vary based on live market demand, service history, physical inspection, documentation, and buyer-seller negotiation.
                </p>
              </div>
            </section>
          </div>

          <div className="report-footer bg-muted/30 p-6 border-t border-border text-center text-sm text-muted-foreground">
            <p>This report was generated using VehicleAI v1.0</p>
            <p className="mt-1">2026 VehicleAI</p>
            <p className="mt-3 text-xs">
              This AI-generated report is for decision-support purposes only. Final valuation should be confirmed with manual inspection, vehicle documentation, and current market conditions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
