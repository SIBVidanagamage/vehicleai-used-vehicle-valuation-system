from flask import Blueprint, jsonify
from utils.report_store import get_reports_from_db
from utils.user_store import get_users

admin_bp = Blueprint("admin", __name__)

METRICS = {
    "r2_score": 87.6,
    "mae": 492425,
    "rmse": 1489883,
    "training_records": 9788,
    "model": "Random Forest Regressor",
}


@admin_bp.get("/dashboard")
def dashboard():
    return jsonify({"totalUsers": 24, "totalEvaluations": 156, "totalReports": 83, "modelAccuracy": 87.6})


@admin_bp.get("/users")
def users():
    return jsonify({"users": get_users()})


@admin_bp.get("/evaluations")
def evaluations():
    return jsonify({"evaluations": get_reports_from_db()})


@admin_bp.get("/reports")
def reports():
    return jsonify({"reports": get_reports_from_db()})


@admin_bp.get("/model-performance")
def model_performance():
    return jsonify(METRICS)


@admin_bp.get("/dataset-summary")
def dataset_summary():
    return jsonify({"totalRecords": 9788, "features": 8, "target": "Price", "region": "Sri Lanka"})
