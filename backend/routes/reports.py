from flask import Blueprint, jsonify
from utils.report_store import get_report_from_db, get_reports_from_db

reports_bp = Blueprint("reports", __name__)


@reports_bp.get("")
def get_reports():
    return jsonify({"reports": get_reports_from_db()})


@reports_bp.get("/<int:report_id>")
def get_report(report_id):
    report = get_report_from_db(report_id)
    if not report:
        return jsonify({"error": "Report not found"}), 404
    return jsonify(report)
