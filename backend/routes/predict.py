from flask import Blueprint, jsonify, request
from utils.model_loader import predict_price
from utils.report_store import save_prediction_record

predict_bp = Blueprint("predict", __name__)


@predict_bp.post("/predict")
def predict():
    try:
        payload = request.get_json() or {}
        result = predict_price(payload)
        saved = save_prediction_record(payload, result)
        result["storage"] = saved
        return jsonify(result)
    except LookupError as error:
        return jsonify({"error": str(error)}), 400
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except RuntimeError as error:
        return jsonify({"error": str(error)}), 500
    except Exception:
        return jsonify({"error": "Prediction failed. Please check model files and input fields."}), 500
