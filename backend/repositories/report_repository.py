from repositories.evaluation_repository import EvaluationRepository
from repositories.json_store import JsonStore
from database.db import get_connection


class ReportRepository:
    """Repository for valuation reports.

    Current prototype behavior keeps JSON fallback storage enabled. Production
    deployment can run schema.sql and use MySQL/PostgreSQL-backed repositories
    with the same API endpoints.
    """

    def __init__(self):
        self.store = JsonStore("saved_reports.json")
        self.evaluations = EvaluationRepository()

    def save_prediction_record(self, payload, prediction):
        try:
            return self.evaluations.save_prediction(payload, prediction)
        except Exception as error:
            file_result = self.save_prediction_record_to_file(payload, prediction)
            return {"saved": file_result.get("saved", False), "database_error": str(error), **file_result}

    def save_prediction_record_to_file(self, payload, prediction):
        try:
            reports = self.store.read_all()
            record = self.evaluations.build_file_record(payload, prediction, len(reports) + 1)
            self.store.write_all([record, *reports])
            return {
                "saved": True,
                "storage": "file",
                "report_id": record["report_id"],
                "report_code": record["report_code"],
            }
        except Exception as error:
            return {"saved": False, "storage": "none", "error": str(error)}

    def list_all(self):
        try:
            connection = get_connection()
            cursor = connection.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT
                  r.id,
                  r.report_code,
                  r.status,
                  r.created_at,
                  e.id AS evaluation_id,
                  e.user_name,
                  e.brand,
                  e.model,
                  e.model AS vehicle_model,
                  e.yom,
                  e.mileage_km,
                  e.fuel_type,
                  e.engine_cc,
                  e.gear,
                  e.vehicle_condition AS `condition`,
                  e.predicted_price_lkr,
                  e.min_price_lkr,
                  e.max_price_lkr,
                  e.confidence_score,
                  e.model_name AS model
                FROM reports r
                JOIN vehicle_evaluations e ON e.id = r.evaluation_id
                ORDER BY r.created_at DESC
                """
            )
            reports = cursor.fetchall()
            cursor.close()
            connection.close()
            return reports
        except Exception:
            return self.store.read_all()

    def find_by_id(self, report_id):
        reports = self.list_all()
        for report in reports:
            if (
                str(report.get("id")) == str(report_id)
                or str(report.get("report_code")) == str(report_id)
                or str(report.get("report_id")) == str(report_id)
            ):
                return report
        return None
