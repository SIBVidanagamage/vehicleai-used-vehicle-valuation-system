from database.db import get_connection
from repositories.json_store import JsonStore


class AnalysisRepository:
    """Repository for damage and paint analysis summaries.

    The current frontend primarily stores these prototype results locally, but
    this repository defines backend-ready persistence for future API expansion.
    """

    def __init__(self):
        self.damage_store = JsonStore("saved_damage_analysis.json")
        self.paint_store = JsonStore("saved_paint_analysis.json")

    def save_damage(self, evaluation_id, result):
        try:
            connection = get_connection()
            cursor = connection.cursor()
            cursor.execute(
                """
                INSERT INTO damage_analysis
                  (evaluation_id, damage_status, damage_type, damaged_area, repair_cost_estimate, vehicle_value_impact,
                   severity_score, uploaded_images_count, detected_issues, recommendation, prototype_note)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    evaluation_id,
                    result.get("damage_status"),
                    result.get("damage_type"),
                    result.get("damaged_area"),
                    result.get("repair_cost_estimate"),
                    result.get("vehicle_value_impact"),
                    result.get("severity_score"),
                    result.get("uploaded_images_count"),
                    ", ".join(result.get("detected_issues", [])),
                    result.get("recommendation"),
                    result.get("prototype_note"),
                ),
            )
            connection.commit()
            cursor.close()
            connection.close()
            return {"saved": True, "storage": "database"}
        except Exception as error:
            record = {"evaluation_id": evaluation_id, **result, "storage": "file", "database_error": str(error)}
            self.damage_store.prepend(record)
            return {"saved": True, "storage": "file", "database_error": str(error)}

    def save_paint(self, evaluation_id, result):
        try:
            connection = get_connection()
            cursor = connection.cursor()
            cursor.execute(
                """
                INSERT INTO paint_analysis
                  (evaluation_id, paint_result, repaint_probability, paint_uniformity_score, uploaded_images_count,
                   suspected_panels, recommendation, prototype_note)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    evaluation_id,
                    result.get("paint_result"),
                    result.get("repaint_probability"),
                    result.get("paint_uniformity_score"),
                    result.get("uploaded_images_count"),
                    ", ".join(result.get("suspected_panels", [])),
                    result.get("recommendation"),
                    result.get("prototype_note"),
                ),
            )
            connection.commit()
            cursor.close()
            connection.close()
            return {"saved": True, "storage": "database"}
        except Exception as error:
            record = {"evaluation_id": evaluation_id, **result, "storage": "file", "database_error": str(error)}
            self.paint_store.prepend(record)
            return {"saved": True, "storage": "file", "database_error": str(error)}
