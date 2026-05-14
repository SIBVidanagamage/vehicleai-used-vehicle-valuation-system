from datetime import datetime

from database.db import get_connection


class EvaluationRepository:
    """Repository for vehicle evaluations and price predictions.

    SQL persistence is database-ready. The ReportRepository provides JSON
    fallback storage when the database is unavailable.
    """

    def save_prediction(self, payload, prediction):
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO vehicle_evaluations
              (user_id, user_name, brand, model, yom, mileage_km, fuel_type, engine_cc, gear, vehicle_condition,
               predicted_price_lkr, min_price_lkr, max_price_lkr, confidence_score, model_name)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                payload.get("user_id"),
                payload.get("user_name") or "User Account",
                payload.get("brand"),
                payload.get("model"),
                payload.get("yom"),
                payload.get("mileage_km"),
                payload.get("fuel_type"),
                payload.get("engine_cc"),
                payload.get("gear"),
                payload.get("condition"),
                prediction.get("predicted_price_lkr"),
                prediction.get("min_price_lkr"),
                prediction.get("max_price_lkr"),
                prediction.get("confidence_score"),
                prediction.get("model"),
            ),
        )
        evaluation_id = cursor.lastrowid
        report_code = f"RPT-{evaluation_id:06d}"

        cursor.execute(
            """
            INSERT INTO reports (evaluation_id, report_code, notes, status)
            VALUES (%s, %s, %s, 'completed')
            """,
            (
                evaluation_id,
                report_code,
                "AI-generated used vehicle market price estimation report.",
            ),
        )
        report_id = cursor.lastrowid
        connection.commit()
        cursor.close()
        connection.close()

        return {
            "saved": True,
            "storage": "database",
            "evaluation_id": evaluation_id,
            "report_id": report_id,
            "report_code": report_code,
        }

    def build_file_record(self, payload, prediction, sequence):
        created_at = datetime.utcnow().isoformat() + "Z"
        evaluation_id = f"EV-{sequence:06d}"
        report_code = f"RPT-{sequence:06d}"
        return {
            "id": evaluation_id,
            "report_id": report_code,
            "report_code": report_code,
            "user_name": payload.get("user_name") or "User Account",
            "user_id": payload.get("user_id"),
            "brand": payload.get("brand"),
            "model": payload.get("model"),
            "vehicle_model": payload.get("model"),
            "yom": payload.get("yom"),
            "mileage_km": payload.get("mileage_km"),
            "fuel_type": payload.get("fuel_type"),
            "engine_cc": payload.get("engine_cc"),
            "gear": payload.get("gear"),
            "condition": payload.get("condition"),
            "predicted_price_lkr": prediction.get("predicted_price_lkr"),
            "min_price_lkr": prediction.get("min_price_lkr"),
            "max_price_lkr": prediction.get("max_price_lkr"),
            "confidence_score": prediction.get("confidence_score"),
            "model_name": prediction.get("model"),
            "model_used": prediction.get("model"),
            "created_at": created_at,
            "status": "Completed",
        }
