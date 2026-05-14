import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const outputPath = path.resolve("VehicleAI_Project_Overview_Report.pdf");

const sections = [
  ["VehicleAI Project Overview", [
    "Final-year project system overview prepared from the actual project implementation.",
    "Project type: AI-assisted used vehicle valuation and inspection support web application.",
  ]],
  ["1. Project Summary", [
    "VehicleAI is a web-based system designed to estimate the market value of used vehicles in Sri Lanka and support that valuation with AI-assisted image analysis. The system combines structured vehicle data, machine learning price prediction, vehicle damage classification, paint/repaint analysis, user report history, PDF report generation, and admin monitoring.",
    "The application has two main roles: client users and administrators. Client users can register, log in, predict vehicle prices, upload images for optional analysis, and generate reports. Administrators can monitor users, evaluations, reports, model performance, and dataset-related information.",
  ]],
  ["2. Main Objectives", [
    "Provide a faster and more structured method for estimating used vehicle market value.",
    "Use machine learning instead of a fixed manual pricing formula.",
    "Support valuation decisions with AI-assisted damage and paint/repaint image analysis.",
    "Generate professional valuation reports that can be viewed, printed, shared, or downloaded as PDF.",
    "Provide an admin interface for monitoring users, evaluations, reports, and model metrics.",
    "Keep the system database-ready while still allowing prototype operation through JSON and browser storage fallback.",
  ]],
  ["3. Technologies Used", [
    "Frontend: React, Vite, TypeScript/TSX, React Router, Tailwind CSS, Radix UI components, Lucide icons, Sonner toast notifications, Recharts, html2canvas, and jsPDF.",
    "Backend: Python Flask, Flask-CORS, Pandas, NumPy, Scikit-learn, TensorFlow, Pillow, Ultralytics YOLO, MySQL Connector, Werkzeug, and python-dotenv.",
    "Machine learning assets: vehicle_price_model.pkl, label_encoders.pkl, car_damage_model.h5, paint_damage_yolov8.pt, and yolov8n.pt.",
  ]],
  ["4. Frontend Implementation", [
    "The frontend is a React single-page application created with Vite. Routing is defined in src/app/routes.ts. Public routes include the cover page, client login, registration, forgot password, and admin login. Client-only routes are protected and displayed inside ClientLayout. Admin-only routes are protected and displayed inside AdminLayout.",
    "The main frontend API layer is src/api/api.js. It connects to the Flask backend at http://127.0.0.1:5000/api and also handles browser localStorage fallback for reports, users, latest evaluations, damage analysis, and paint analysis.",
  ]],
  ["5. Backend Implementation", [
    "The backend is a Flask application started from backend/app.py. It enables CORS for local Vite development ports, loads environment variables from backend/.env, loads model assets, registers API blueprints, and exposes image prediction endpoints.",
    "Registered route groups include /api/auth for authentication, /api/predict for price prediction, /api/reports for reports, /api/admin for admin features, /predict-damage for damage classification, and /predict-paint-damage for paint damage detection.",
  ]],
  ["6. Vehicle Price Prediction", [
    "The price prediction module uses a trained Random Forest Regressor. The backend loads backend/vehicle_price_model.pkl and backend/label_encoders.pkl through backend/utils/model_loader.py.",
    "The user enters brand, model, year of manufacture, mileage, fuel type, engine capacity, transmission, and condition. These are converted into the model expected training features: Brand, Model, YOM, Engine (cc), Gear, Fuel Type, Millage(KM), Condition, and Vehicle_Age.",
    "Vehicle_Age is calculated as 2026 minus the year of manufacture. The backend returns the predicted price in LKR, a minimum range at 92 percent of prediction, a maximum range at 108 percent of prediction, confidence score 87.6 percent, and model name Random Forest Regressor.",
  ]],
  ["7. Damage Analysis", [
    "Damage analysis uses a TensorFlow/Keras model stored at backend/models/car_damage_model.h5. The implementation is in backend/damage_predictor.py.",
    "Uploaded images are opened with Pillow, converted to RGB, resized to 224 x 224, normalized, and passed to the Keras model. The model classifies damage as Minor Damage, Moderate Damage, or Severe Damage.",
    "The frontend maps the model result into a report-friendly summary with damage status, damaged area, estimated repair cost, value impact, confidence, detected issues, and recommendation. Severity bands are used to estimate repair cost and valuation impact.",
  ]],
  ["8. Paint / Repaint Analysis", [
    "Paint analysis primarily uses a YOLOv8 model stored at backend/models/paint_damage_yolov8.pt. The implementation is in backend/paint_predictor.py.",
    "The YOLO model detects paint-related classes: Crack, Dent, PDR-Dent, Paint-Crack, Paint-fading, Rust, and Scratch. It returns detections, detected classes, repaint probability, paint uniformity score, result text, and recommendation.",
    "The frontend also contains a fallback browser-side color and brightness comparison method. If the YOLO backend is unavailable, uploaded panel images are compared locally to produce a prototype repaint probability and paint uniformity result.",
  ]],
  ["9. Reports and PDF Export", [
    "After a price prediction, the frontend normalizes the result into an evaluation/report record and saves it to valuation history. A report can include vehicle details, estimated market value, price range, model information, damage analysis, paint analysis, valuation notes, and disclaimer.",
    "The report page supports viewing, printing, sharing, and PDF download. PDF generation in the app uses html2canvas to capture the report content and jsPDF to create a multi-page PDF.",
  ]],
  ["10. Authentication and OTP", [
    "Client authentication includes login, registration, remember-me session behavior, forgot password, OTP verification, and password reset. Admin authentication uses a separate admin login route and admin-only protected pages.",
    "Default demo credentials exist in the project: user@vehicleai.com / user123 for client access, and admin@vehicleai.com / admin123 for admin access.",
    "OTP reset logic is implemented in backend/utils/email_otp.py. OTP codes are six digits, expire after ten minutes, and are sent through SMTP when configured. In development mode, missing SMTP configuration returns/logs the OTP for testing.",
  ]],
  ["11. Data Storage", [
    "The backend is database-ready through backend/database/db.py and backend/database/schema.sql. It is designed for MySQL and includes tables for users, vehicle evaluations, reports, damage analysis, paint analysis, model metrics, and dataset records.",
    "If the database is unavailable, repositories fall back to JSON files such as backend/database/saved_users.json and backend/database/saved_reports.json. The frontend also uses localStorage for sessions, reports, latest evaluation, and image analysis summaries.",
  ]],
  ["12. Admin Module", [
    "The admin module includes dashboard statistics, user management, evaluations, reports, model performance, dataset information, and settings pages.",
    "Admin metrics shown in the project include model accuracy/R2 display of 87.6 percent, MAE Rs. 492,425, RMSE Rs. 1,489,883, and 9,788 training records. The admin dashboard also references a paint dataset size of 456 images.",
  ]],
  ["13. Overall Workflow", [
    "1. User registers or logs in.",
    "2. User enters vehicle details.",
    "3. Frontend sends data to Flask /api/predict.",
    "4. Backend encodes inputs and predicts price using the Random Forest model.",
    "5. Frontend saves and displays the valuation result.",
    "6. User can run optional damage and paint/repaint image analysis.",
    "7. Final report combines vehicle details, price prediction, model metrics, damage result, paint result, and notes.",
    "8. User can view, print, share, or download the report as PDF.",
    "9. Admin can monitor users, reports, evaluations, and model performance.",
  ]],
  ["14. Accuracy Note", [
    "The project should be described as a working prototype/final-year project system with real backend ML prediction endpoints and trained model files. It also includes database-ready architecture, but some admin metrics and default accounts are seeded/demo values. The application uses browser localStorage heavily for frontend persistence while the backend supports MySQL with JSON fallback.",
  ]],
];

const pageWidth = 595;
const pageHeight = 842;
const margin = 48;
const leading = 14;
const bodySize = 10;
const headSize = 13;
const titleSize = 18;

let pages = [];
let current = [];
let y = pageHeight - margin;

function wrapText(text, width) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function addLine(text, size = bodySize, gapAfter = 0) {
  if (y < margin + leading) {
    pages.push(current);
    current = [];
    y = pageHeight - margin;
  }
  current.push({ x: margin, y, size, text });
  y -= (size <= bodySize ? leading : size + 5) + gapAfter;
}

for (const [heading, paragraphs] of sections) {
  if (heading !== "VehicleAI Project Overview" && y < margin + 60) {
    pages.push(current);
    current = [];
    y = pageHeight - margin;
  }
  for (const line of wrapText(heading, heading === "VehicleAI Project Overview" ? 42 : 70)) {
    addLine(line, heading === "VehicleAI Project Overview" ? titleSize : headSize, 3);
  }
  for (const paragraph of paragraphs) {
    const width = /^\d+\./.test(paragraph) ? 84 : 88;
    for (const line of wrapText(paragraph, width)) addLine(line);
    y -= 5;
  }
  y -= 4;
}
if (current.length) pages.push(current);

const objects = [];
function addObject(data) {
  objects.push(data);
  return objects.length;
}
function pdfText(text) {
  return String(text).replaceAll("\\\\", "\\\\\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

const catalogId = addObject(null);
const pagesId = addObject(null);
const fontId = addObject(Buffer.from("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"));
const pageIds = [];
const contentIds = [];

pages.forEach((lines, index) => {
  const commands = ["BT"];
  for (const line of lines) {
    commands.push(`/F1 ${line.size} Tf`);
    commands.push(`1 0 0 1 ${line.x} ${line.y} Tm (${pdfText(line.text)}) Tj`);
  }
  commands.push("/F1 8 Tf");
  commands.push(`1 0 0 1 ${pageWidth - margin - 60} 28 Tm (Page ${index + 1} of ${pages.length}) Tj`);
  commands.push("ET");
  const compressed = zlib.deflateSync(Buffer.from(commands.join("\n"), "latin1"));
  const contentId = addObject(Buffer.concat([
    Buffer.from(`<< /Length ${compressed.length} /Filter /FlateDecode >>\nstream\n`),
    compressed,
    Buffer.from("\nendstream"),
  ]));
  contentIds.push(contentId);
  pageIds.push(addObject(null));
});

objects[pagesId - 1] = Buffer.from(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`);
objects[catalogId - 1] = Buffer.from(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

pageIds.forEach((pageId, index) => {
  objects[pageId - 1] = Buffer.from(
    `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] ` +
    `/Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentIds[index]} 0 R >>`
  );
});

const chunks = [Buffer.from("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n", "binary")];
const offsets = [0];
objects.forEach((data, index) => {
  offsets.push(Buffer.concat(chunks).length);
  chunks.push(Buffer.from(`${index + 1} 0 obj\n`));
  chunks.push(data);
  chunks.push(Buffer.from("\nendobj\n"));
});
const body = Buffer.concat(chunks);
const xrefOffset = body.length;
const xref = [
  `xref\n0 ${objects.length + 1}`,
  "0000000000 65535 f ",
  ...offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n `),
  "trailer",
  `<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>`,
  "startxref",
  String(xrefOffset),
  "%%EOF\n",
].join("\n");

fs.writeFileSync(outputPath, Buffer.concat([body, Buffer.from(xref)]));
console.log(`${outputPath}`);
console.log(`pages=${pages.length}`);
