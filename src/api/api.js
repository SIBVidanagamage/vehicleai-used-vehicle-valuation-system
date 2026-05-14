const BASE_URL = "http://127.0.0.1:5000/api";
const BACKEND_URL = "http://127.0.0.1:5000";
const REPORTS_KEY = "vehicleaiReports";
const LATEST_KEY = "latestEvaluation";
const USERS_KEY = "vehicleaiUsers";
const DELETED_USERS_KEY = "vehicleaiDeletedUsers";
const DAMAGE_KEY = "vehicleaiDamageAnalysis";
const PAINT_KEY = "vehicleaiPaintAnalysis";

async function request(path, options = {}, fallback) {
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    return {
      ...fallback,
      connectionWarning: "Backend connection unavailable. Showing locally saved data.",
    };
  }
}

async function authRequest(path, payload) {
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ...data, error: data.error || `Request failed: ${response.status}` };
    }
    return data;
  } catch {
    return { error: "Backend connection unavailable. Please start Flask backend on port 5000.", backendUnavailable: true };
  }
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function getLocalClientUserByEmail(email) {
  const normalizedEmail = normalizeEmail(email);
  return getLocalUsers().find((user) =>
    user.role === "client" &&
    user.email === normalizedEmail &&
    user.status !== "disabled"
  ) || null;
}

export function login(credentials) {
  if (credentials.email === "user@vehicleai.com" && credentials.password === "user123") {
    return Promise.resolve({
      user: { name: "User Account", email: credentials.email, role: "client", phone: "+94 77 123 4567" },
    });
  }

  const localUser = getLocalUsers().find((user) =>
    user.role === "client" &&
    user.email === String(credentials.email || "").trim().toLowerCase() &&
    user.password === credentials.password &&
    user.status !== "disabled"
  );

  if (localUser) {
    const { password, ...publicUser } = localUser;
    return Promise.resolve({ user: publicUser });
  }

  return request("/auth/login", { method: "POST", body: JSON.stringify(credentials) }, {
    user: null,
    error: "Invalid client credentials.",
  }).then((result) => {
    return result;
  });
}

export function adminLogin(credentials) {
  const email = String(credentials.email || "").trim().toLowerCase();
  const password = String(credentials.password || "").trim();

  if (email === "admin@vehicleai.com" && password === "admin123") {
    return Promise.resolve({
      user: { name: "Admin Account", email, role: "admin" },
    });
  }

  return request("/auth/admin-login", { method: "POST", body: JSON.stringify({ email, password }) }, {
    user: null,
    error: "Invalid admin credentials.",
  });
}

export function register(payload) {
  return request("/auth/register", { method: "POST", body: JSON.stringify(payload) }, {
    user: { name: payload.full_name, email: payload.email, phone: payload.phone, role: "client" },
  }).then((result) => {
    const user = normalizeStoredUser(result.user || {
      name: payload.full_name,
      email: payload.email,
      phone: payload.phone,
      role: "client",
      password: payload.password,
    });
    if (result.connectionWarning) {
      user.password = payload.password;
    }
    saveLocalUser(user);
    return { ...result, user };
  });
}

export function checkForgotPasswordEmail(email) {
  return authRequest("/auth/forgot-password/check-email", { email });
}

export function sendForgotPasswordOtp(email) {
  return authRequest("/auth/forgot-password/send-otp", { email });
}

export function verifyForgotPasswordOtp(payload) {
  return authRequest("/auth/forgot-password/verify-otp", payload);
}

export function resetForgotPassword(payload) {
  return authRequest("/auth/forgot-password/reset", payload);
}

export function predictVehiclePrice(payload) {
  return fetch(`${BASE_URL}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        return { error: data.error || `Prediction failed: ${response.status}` };
      }

      return data;
    })
    .catch((error) => {
      const data = {
        error: "Backend prediction API unavailable. Please start Flask backend on port 5000.",
        details: String(error),
      };
      return data;
    });
}

export async function predictVehicleDamage(imageFile) {
  try {
    const formData = new FormData();
    formData.append("image", imageFile);

    const response = await fetch(`${BACKEND_URL}/predict-damage`, {
      method: "POST",
      body: formData,
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return { error: data.error || `Damage prediction failed: ${response.status}`, details: data.details };
    }

    return data;
  } catch (error) {
    return {
      error: "Damage prediction API unavailable. Please check the Flask backend.",
      details: String(error),
    };
  }
}

export async function predictVehiclePaintDamage(imageFile) {
  try {
    const formData = new FormData();
    formData.append("image", imageFile);

    const response = await fetch(`${BACKEND_URL}/predict-paint-damage`, {
      method: "POST",
      body: formData,
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return { error: data.error || `Paint prediction failed: ${response.status}`, details: data.details };
    }

    return data;
  } catch (error) {
    return {
      error: "Paint damage prediction API unavailable. Using local image comparison prototype.",
      details: String(error),
    };
  }
}

function getDamageSeverityBand(damageType) {
  const normalized = String(damageType || "").toLowerCase();

  if (normalized.includes("severe") || normalized.includes("major") || normalized.includes("heavy")) {
    return { label: "Severe", repairMin: 80000, repairMax: 180000, valueImpactMin: 8, valueImpactMax: 15 };
  }

  if (normalized.includes("moderate") || normalized.includes("medium")) {
    return { label: "Moderate", repairMin: 35000, repairMax: 90000, valueImpactMin: 4, valueImpactMax: 8 };
  }

  if (normalized.includes("minor") || normalized.includes("scratch") || normalized.includes("small")) {
    return { label: "Minor", repairMin: 10000, repairMax: 35000, valueImpactMin: 1, valueImpactMax: 4 };
  }

  if (normalized.includes("no damage") || normalized.includes("none") || normalized.includes("normal")) {
    return { label: "No Visible Damage", repairMin: 0, repairMax: 0, valueImpactMin: 0, valueImpactMax: 1 };
  }

  return { label: "Unconfirmed", repairMin: 20000, repairMax: 60000, valueImpactMin: 2, valueImpactMax: 6 };
}

function formatLkrRange(min, max) {
  if (!max) return "No immediate repair cost estimated";
  return `Rs. ${Number(min).toLocaleString()} - Rs. ${Number(max).toLocaleString()}`;
}

function normalizeDamageAnalysisResult(result, vehicleValue = 0) {
  if (!result) return null;

  const damageStatus = result.damage_status || result.damage_type || result.ai_prediction?.damage_type || "Unknown Damage";
  const severity = getDamageSeverityBand(damageStatus);
  const estimatedValue = Number(vehicleValue || 0);
  const impactMin = estimatedValue ? Math.round((estimatedValue * severity.valueImpactMin) / 100) : 0;
  const impactMax = estimatedValue ? Math.round((estimatedValue * severity.valueImpactMax) / 100) : 0;
  const vehicleValueImpact = estimatedValue && impactMax
    ? `${severity.valueImpactMin}% - ${severity.valueImpactMax}% (${formatLkrRange(impactMin, impactMax)})`
    : `${severity.valueImpactMin}% - ${severity.valueImpactMax}% of estimated market value`;

  return {
    ...result,
    damage_status: damageStatus,
    damage_type: result.damage_type || damageStatus,
    damaged_area: result.damaged_area || "Uploaded exterior image area",
    repair_cost_estimate: result.repair_cost_estimate || formatLkrRange(severity.repairMin, severity.repairMax),
    vehicle_value_impact: result.vehicle_value_impact || vehicleValueImpact,
  };
}

export function mapDamagePredictionToAnalysis(prediction, uploadedCount, vehicleValue = 0) {
  const damageType = prediction.predicted_class || prediction.damage_type || "Unknown";
  const confidence = Number(prediction.confidence || 0);
  const severity = getDamageSeverityBand(damageType);
  const estimatedValue = Number(vehicleValue || 0);
  const impactMin = estimatedValue ? Math.round((estimatedValue * severity.valueImpactMin) / 100) : 0;
  const impactMax = estimatedValue ? Math.round((estimatedValue * severity.valueImpactMax) / 100) : 0;
  const valueImpact = estimatedValue && impactMax
    ? `${severity.valueImpactMin}% - ${severity.valueImpactMax}% (${formatLkrRange(impactMin, impactMax)})`
    : `${severity.valueImpactMin}% - ${severity.valueImpactMax}% of estimated market value`;

  return normalizeDamageAnalysisResult({
    damage_status: damageType,
    damage_type: damageType,
    damaged_area: uploadedCount > 1 ? "Uploaded exterior panels" : "Front exterior / uploaded image area",
    repair_cost_estimate: formatLkrRange(severity.repairMin, severity.repairMax),
    vehicle_value_impact: valueImpact,
    confidence,
    uploaded_images_count: uploadedCount,
    detected_issues: [
      `AI classification: ${damageType}`,
      `Model confidence: ${confidence.toFixed(2)}%`,
      `Estimated severity band: ${severity.label}`,
    ],
    recommendation: confidence < 60
      ? `${damageType} detected. Since AI confidence is below 60%, manual inspection is recommended before final valuation.`
      : `${damageType} detected. Use this result as supporting evidence with the valuation report.`,
    prototype_note: "AI Damage Classification: This result is generated by the trained Flask backend model.",
    ai_prediction: {
      damage_type: damageType,
      predicted_class: damageType,
      confidence,
    },
  }, vehicleValue);
}

export function normalizeEvaluationRecord({ user, vehicle, prediction }) {
  const createdAt = new Date().toISOString();
  const id = `EV-${Date.now().toString().slice(-6)}`;
  const reportId = `RPT-${Date.now().toString().slice(-6)}`;

  return {
    id,
    report_id: reportId,
    report_code: reportId,
    user_name: user?.name || "User Account",
    user_email: String(user?.email || "").trim().toLowerCase(),
    user_id: user?.id || null,
    brand: vehicle.brand,
    model: vehicle.model,
    vehicle_model: vehicle.model,
    yom: Number(vehicle.yom),
    mileage_km: Number(vehicle.mileage_km),
    fuel_type: vehicle.fuel_type,
    engine_cc: Number(vehicle.engine_cc),
    gear: vehicle.gear,
    condition: vehicle.condition,
    predicted_price_lkr: Number(prediction.predicted_price_lkr),
    min_price_lkr: Number(prediction.min_price_lkr),
    max_price_lkr: Number(prediction.max_price_lkr),
    confidence_score: Number(prediction.confidence_score || 87.6),
    model_name: prediction.model || "Random Forest Regressor",
    model_used: prediction.model || "Random Forest Regressor",
    prediction_model: prediction.model || "Random Forest Regressor",
    created_at: createdAt,
    status: "Completed",
    storage: prediction.storage,
  };
}

export function getLocalReports() {
  return JSON.parse(localStorage.getItem(REPORTS_KEY) || "[]");
}

export function saveLocalReport(record) {
  const normalizedRecord = normalizeStoredReport(record);
  const reports = getSavedValuationHistory();
  const nextReports = [
    normalizedRecord,
    ...reports.filter((item) => item.report_id !== normalizedRecord.report_id && item.id !== normalizedRecord.id),
  ];
  localStorage.setItem(REPORTS_KEY, JSON.stringify(nextReports));
  localStorage.setItem(LATEST_KEY, JSON.stringify(normalizedRecord));
  return normalizedRecord;
}

export function deleteLocalReport(id) {
  const reports = getSavedValuationHistory();
  const nextReports = reports.filter((item) =>
    String(item.report_id) !== String(id) &&
    String(item.report_code) !== String(id) &&
    String(item.id) !== String(id)
  );
  localStorage.setItem(REPORTS_KEY, JSON.stringify(nextReports));

  const latest = readJsonStorage(LATEST_KEY, null);
  if (
    latest &&
    (String(latest.report_id) === String(id) || String(latest.report_code) === String(id) || String(latest.id) === String(id))
  ) {
    localStorage.removeItem(LATEST_KEY);
  }

  return nextReports;
}

function readJsonStorage(key, fallback, storage = localStorage) {
  try {
    return JSON.parse(storage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

export function normalizeStoredReport(item) {
  const vehicle = item.vehicle || {};
  const prediction = item.prediction || {};
  const timestamp = item.created_at || item.createdAt || new Date().toISOString();
  const id = item.id || `EV-${Date.parse(timestamp).toString().slice(-6)}`;
  const reportId = item.report_id || item.report_code || `RPT-${String(id).replace("EV-", "")}`;

  return {
    id,
    report_id: reportId,
    report_code: item.report_code || reportId,
    user_name: item.user_name || item.user || item.userName || "User Account",
    user_email: String(item.user_email || item.userEmail || item.email || item.user?.email || "").trim().toLowerCase(),
    user_id: item.user_id || null,
    brand: item.brand || vehicle.brand || "Unknown",
    model: item.vehicle_model || item.model || vehicle.model || "Unknown",
    vehicle_model: item.vehicle_model || item.model || vehicle.model || "Unknown",
    yom: Number(item.yom || vehicle.yom || vehicle.year || 0),
    mileage_km: Number(item.mileage_km || vehicle.mileage_km || vehicle.mileage || 0),
    fuel_type: item.fuel_type || vehicle.fuel_type || vehicle.fuelType || "-",
    engine_cc: Number(item.engine_cc || vehicle.engine_cc || vehicle.engineCapacity || 0),
    gear: item.gear || vehicle.gear || vehicle.transmission || "-",
    condition: item.condition || vehicle.condition || "-",
    predicted_price_lkr: Number(item.predicted_price_lkr || prediction.predicted_price_lkr || 0),
    min_price_lkr: Number(item.min_price_lkr || prediction.min_price_lkr || 0),
    max_price_lkr: Number(item.max_price_lkr || prediction.max_price_lkr || 0),
    confidence_score: Number(item.confidence_score || prediction.confidence_score || 87.6),
    model_name: item.model_name || item.model_used || item.prediction_model || prediction.model || "Random Forest Regressor",
    model_used: item.model_used || item.model_name || item.prediction_model || prediction.model || "Random Forest Regressor",
    prediction_model: item.prediction_model || item.model_used || item.model_name || prediction.model || "Random Forest Regressor",
    created_at: timestamp,
    status: item.status || "Completed",
    storage: item.storage || prediction.storage,
    damage_analysis: normalizeDamageAnalysisResult(
      item.damage_analysis || getDamageAnalysisForReport(reportId, id),
      Number(item.predicted_price_lkr || prediction.predicted_price_lkr || 0),
    ),
    paint_analysis: normalizePaintAnalysisResult(item.paint_analysis || getPaintAnalysisForReport(reportId, id)),
  };
}

export function getSavedValuationHistory() {
  const reports = readJsonStorage(REPORTS_KEY, []);
  const latest = readJsonStorage(LATEST_KEY, null);
  const merged = [
    ...reports,
    ...(latest ? [latest] : []),
  ].map(normalizeStoredReport);

  const seen = new Set();
  return merged.filter((item) => {
    const key = item.report_id || item.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getSavedValuationHistoryForUser(user) {
  const email = String(user?.email || "").trim().toLowerCase();
  if (!email) return [];

  return getSavedValuationHistory().filter((report) =>
    String(report.user_email || "").trim().toLowerCase() === email
  );
}

function mergeReports(primary, fallback) {
  const merged = [...primary, ...fallback].map(normalizeStoredReport);
  const seen = new Set();
  return merged.filter((item) => {
    const key = item.report_id || item.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getLocalReport(id, user) {
  const reports = user ? getSavedValuationHistoryForUser(user) : getSavedValuationHistory();
  const latest = readJsonStorage(LATEST_KEY, null);

  if (id === "latest") {
    if (!latest) return null;
    const normalizedLatest = normalizeStoredReport(latest);
    const email = String(user?.email || "").trim().toLowerCase();
    if (email && String(normalizedLatest.user_email || "").trim().toLowerCase() !== email) {
      return reports[0] || null;
    }
    return normalizedLatest;
  }

  return reports.find((item) => String(item.report_id) === String(id) || String(item.id) === String(id) || String(item.report_code) === String(id))
    || null;
}

export function getReports() {
  return request("/reports", {}, { reports: getSavedValuationHistory() });
}

export function getReport(id) {
  return request(`/reports/${id}`, {}, getLocalReport(id) || {});
}

export function getAdminDashboard() {
  return request("/admin/dashboard", {}, { totalUsers: 24, totalEvaluations: 156, totalReports: 83, modelAccuracy: 87.6 });
}

export function getAdminUsers() {
  return request("/admin/users", {}, { users: getSavedUsers() }).then((result) => ({
    ...result,
    users: mergeUsers(getSavedUsers(), result.users || []),
  }));
}

export function getAdminEvaluations() {
  return request("/admin/evaluations", {}, { evaluations: getSavedValuationHistory() }).then((result) => ({
    ...result,
    evaluations: mergeReports(result.evaluations || [], getSavedValuationHistory()),
  }));
}

export function getModelPerformance() {
  return request("/admin/model-performance", {}, {
    r2_score: 87.6,
    mae: 492425,
    rmse: 1489883,
    training_records: 9788,
  });
}

export function normalizeStoredUser(user) {
  const createdAt = user.created_at || user.createdAt || new Date().toISOString();
  const email = String(user.email || "").trim().toLowerCase();
  const normalizedUser = {
    id: user.id || user.user_id || `U-${Date.now().toString().slice(-6)}`,
    name: user.name || user.full_name || "User Account",
    email,
    phone: user.phone || "-",
    role: user.role || "client",
    created_at: createdAt,
    date: user.date || new Date(createdAt).toISOString().slice(0, 10),
    status: user.status || "active",
  };

  if (user.password) {
    normalizedUser.password = user.password;
  }

  return normalizedUser;
}

export function getDefaultAdminUser() {
  return {
    id: "U-ADMIN",
    name: "Admin Account",
    email: "admin@vehicleai.com",
    phone: "-",
    role: "admin",
    created_at: "2026-03-01T00:00:00.000Z",
    date: "2026-03-01",
    status: "active",
  };
}

export function getLocalUsers() {
  return readJsonStorage(USERS_KEY, []).map(normalizeStoredUser);
}

function getDeletedUserEmails() {
  return new Set(readJsonStorage(DELETED_USERS_KEY, []).map((email) => String(email).trim().toLowerCase()));
}

function saveDeletedUserEmail(email) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail) return;

  const deletedEmails = getDeletedUserEmails();
  deletedEmails.add(normalizedEmail);
  localStorage.setItem(DELETED_USERS_KEY, JSON.stringify(Array.from(deletedEmails)));
}

function restoreDeletedUserEmail(email) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const deletedEmails = getDeletedUserEmails();
  deletedEmails.delete(normalizedEmail);
  localStorage.setItem(DELETED_USERS_KEY, JSON.stringify(Array.from(deletedEmails)));
}

function mergeUsers(primary, fallback) {
  const deletedEmails = getDeletedUserEmails();
  const merged = [getDefaultAdminUser(), ...primary, ...fallback].map(normalizeStoredUser);
  const seen = new Set();
  return merged.filter((user) => {
    if (user.role !== "admin" && deletedEmails.has(user.email)) return false;

    const key = user.email || user.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getSavedUsers() {
  return mergeUsers(getLocalUsers(), []);
}

export function saveLocalUser(user) {
  const normalizedUser = normalizeStoredUser(user);
  restoreDeletedUserEmail(normalizedUser.email);
  const users = getSavedUsers().filter((item) => item.role !== "admin");
  const nextUsers = [
    normalizedUser,
    ...users.filter((item) => item.email !== normalizedUser.email && item.id !== normalizedUser.id),
  ];
  localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
  return normalizedUser;
}

export function updateLocalUser(email, updates) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  restoreDeletedUserEmail(normalizedEmail);
  const users = getSavedUsers().filter((item) => item.role !== "admin");
  const existingUser = users.find((user) => user.email === normalizedEmail);
  const updatedUser = normalizeStoredUser({
    ...(existingUser || {}),
    ...updates,
    email: normalizedEmail,
    role: "client",
  });
  const nextUsers = users.map((user) => {
    if (user.email !== normalizedEmail) return user;
    return updatedUser;
  });
  const usersToSave = existingUser ? nextUsers : [updatedUser, ...nextUsers];
  localStorage.setItem(USERS_KEY, JSON.stringify(usersToSave));
  return mergeUsers(usersToSave, []);
}

export function deleteLocalUser(email) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  saveDeletedUserEmail(normalizedEmail);
  const nextUsers = getSavedUsers()
    .filter((item) => item.role !== "admin")
    .filter((item) => item.email !== normalizedEmail);
  localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
  return mergeUsers(nextUsers, []);
}

export function getDamageAnalyses() {
  return readJsonStorage(DAMAGE_KEY, []);
}

export function getDamageAnalysisForReport(reportId, evaluationId) {
  const analyses = getDamageAnalyses();
  return analyses.find((item) =>
    String(item.report_id) === String(reportId) ||
    String(item.evaluation_id) === String(evaluationId)
  ) || null;
}

export function getDamageStatusForReport(report) {
  return report?.damage_analysis?.damage_status ||
    getDamageAnalysisForReport(report?.report_id || report?.report_code, report?.id)?.damage_status ||
    "Not Analyzed";
}

export function saveDamageAnalysisResult(result) {
  const latest = readJsonStorage(LATEST_KEY, null);
  const reportId = result.report_id || latest?.report_id || latest?.report_code || null;
  const evaluationId = result.evaluation_id || latest?.id || null;
  const normalizedResult = {
    id: result.id || `DMG-${Date.now().toString().slice(-6)}`,
    report_id: reportId,
    evaluation_id: evaluationId,
    damage_status: result.damage_status,
    damage_type: result.damage_type || result.ai_prediction?.damage_type || result.damage_status,
    damaged_area: result.damaged_area || "Uploaded exterior image area",
    repair_cost_estimate: result.repair_cost_estimate || "Manual repair estimate required",
    vehicle_value_impact: result.vehicle_value_impact || "Manual value adjustment required",
    severity_score: result.severity_score,
    confidence: result.confidence ?? result.ai_prediction?.confidence ?? null,
    uploaded_images_count: result.uploaded_images_count,
    detected_issues: result.detected_issues || [],
    recommendation: result.recommendation,
    prototype_note: result.prototype_note,
    ai_prediction: result.ai_prediction || null,
    image_names: result.image_names || [],
    created_at: result.created_at || new Date().toISOString(),
  };

  const analyses = getDamageAnalyses();
  const nextAnalyses = [
    normalizedResult,
    ...analyses.filter((item) => item.report_id !== reportId && item.evaluation_id !== evaluationId),
  ];
  localStorage.setItem(DAMAGE_KEY, JSON.stringify(nextAnalyses));

  if (latest) {
    const latestWithDamage = { ...latest, damage_analysis: normalizedResult };
    localStorage.setItem(LATEST_KEY, JSON.stringify(latestWithDamage));
  }

  const reports = getSavedValuationHistory();
  const updatedReports = reports.map((report) => {
    if (String(report.report_id) === String(reportId) || String(report.id) === String(evaluationId)) {
      return { ...report, damage_analysis: normalizedResult };
    }
    return report;
  });
  localStorage.setItem(REPORTS_KEY, JSON.stringify(updatedReports));

  return normalizedResult;
}

export function getPaintAnalyses() {
  return readJsonStorage(PAINT_KEY, []);
}

export function getPaintAnalysisForReport(reportId, evaluationId) {
  const analyses = getPaintAnalyses();
  return analyses.find((item) =>
    String(item.report_id) === String(reportId) ||
    String(item.evaluation_id) === String(evaluationId)
  ) || null;
}

export function getPaintStatusForReport(report) {
  const status = report?.paint_analysis?.paint_result ||
    getPaintAnalysisForReport(report?.report_id || report?.report_code, report?.id)?.paint_result ||
    "Not Analyzed";

  return status === "Repaint Suspected on Selected Panels" ? "Repaint Suspected" : status;
}

function normalizePaintAnalysisResult(result) {
  if (!result) return null;

  const isLegacyPrototype = String(result.prototype_note || "").toLowerCase().includes("simulated");

  return {
    ...result,
    detected_classes: result.detected_classes || [],
    prototype_note: isLegacyPrototype
      ? "Legacy Prototype Analysis: This result was generated before YOLOv8 paint detection was connected. Re-run Paint Analysis to generate detected paint issues with the trained model."
      : result.prototype_note,
  };
}

export function savePaintAnalysisResult(result) {
  const latest = readJsonStorage(LATEST_KEY, null);
  const reportId = result.report_id || latest?.report_id || latest?.report_code || null;
  const evaluationId = result.evaluation_id || latest?.id || null;
  const normalizedResult = {
    id: result.id || `PNT-${Date.now().toString().slice(-6)}`,
    report_id: reportId,
    evaluation_id: evaluationId,
    repaint_probability: result.repaint_probability,
    paint_uniformity_score: result.paint_uniformity_score,
    paint_result: result.paint_result,
    uploaded_images_count: result.uploaded_images_count,
    suspected_panels: result.suspected_panels || [],
    detected_classes: result.detected_classes || [],
    recommendation: result.recommendation,
    prototype_note: result.prototype_note,
    image_names: result.image_names || [],
    created_at: result.created_at || new Date().toISOString(),
  };

  const analyses = getPaintAnalyses();
  const nextAnalyses = [
    normalizedResult,
    ...analyses.filter((item) => item.report_id !== reportId && item.evaluation_id !== evaluationId),
  ];
  localStorage.setItem(PAINT_KEY, JSON.stringify(nextAnalyses));

  if (latest) {
    const latestWithPaint = { ...latest, paint_analysis: normalizedResult };
    localStorage.setItem(LATEST_KEY, JSON.stringify(latestWithPaint));
  }

  const reports = getSavedValuationHistory();
  const updatedReports = reports.map((report) => {
    if (String(report.report_id) === String(reportId) || String(report.id) === String(evaluationId)) {
      return { ...report, paint_analysis: normalizedResult };
    }
    return report;
  });
  localStorage.setItem(REPORTS_KEY, JSON.stringify(updatedReports));

  return normalizedResult;
}
