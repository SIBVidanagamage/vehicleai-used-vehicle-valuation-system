import os
from pathlib import Path
from uuid import uuid4

from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.utils import secure_filename

try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = None

from routes.auth import auth_bp
from routes.predict import predict_bp
from routes.reports import reports_bp
from routes.admin import admin_bp
from utils.model_loader import load_model_assets
from damage_predictor import predict_damage
from paint_predictor import predict_paint_damage


BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
ALLOWED_IMAGE_EXTENSIONS = {"jpg", "jpeg", "png", "webp", "bmp"}


def load_env_file(path):
    if load_dotenv:
        load_dotenv(path, override=True)
        return

    if not path.exists():
        return

    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key:
            os.environ[key] = value


def is_allowed_image(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_IMAGE_EXTENSIONS


def create_app():
    load_env_file(BASE_DIR / ".env")
    app = Flask(__name__)
    allowed_origins = [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5175",
    ]
    CORS(
        app,
        origins=allowed_origins,
        supports_credentials=True,
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization"],
    )
    load_model_assets()
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(predict_bp, url_prefix="/api")
    app.register_blueprint(reports_bp, url_prefix="/api/reports")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "message": "VehicleAI backend running"})

    @app.route("/predict-damage", methods=["POST", "OPTIONS"])
    def predict_vehicle_damage():
        if request.method == "OPTIONS":
            return jsonify({"status": "ok"}), 200

        temp_path = None

        try:
            if "image" not in request.files:
                return jsonify({"error": "Image file is required."}), 400

            image_file = request.files["image"]
            if not image_file or not image_file.filename:
                return jsonify({"error": "Image file is required."}), 400

            if not is_allowed_image(image_file.filename):
                return jsonify({"error": "Only image files are allowed."}), 400

            safe_name = secure_filename(image_file.filename)
            extension = safe_name.rsplit(".", 1)[1].lower()
            temp_path = UPLOAD_DIR / f"{uuid4().hex}.{extension}"
            image_file.save(temp_path)

            result = predict_damage(temp_path)
            return jsonify(result)
        except FileNotFoundError as error:
            return jsonify({"error": str(error)}), 503
        except RuntimeError as error:
            return jsonify({"error": str(error)}), 503
        except Exception as error:
            return jsonify({"error": "Damage prediction failed.", "details": str(error)}), 500
        finally:
            if temp_path and temp_path.exists():
                temp_path.unlink()

    @app.route("/predict-paint-damage", methods=["POST", "OPTIONS"])
    def predict_vehicle_paint_damage():
        if request.method == "OPTIONS":
            return jsonify({"status": "ok"}), 200

        temp_path = None

        try:
            if "image" not in request.files:
                return jsonify({"error": "Image file is required."}), 400

            image_file = request.files["image"]
            if not image_file.filename:
                return jsonify({"error": "Image filename is required."}), 400

            safe_name = secure_filename(image_file.filename)
            if not is_allowed_image(safe_name):
                return jsonify({"error": "Unsupported image type. Use jpg, jpeg, png, webp, or bmp."}), 400

            extension = safe_name.rsplit(".", 1)[1].lower()
            temp_path = UPLOAD_DIR / f"{uuid4().hex}.{extension}"
            image_file.save(temp_path)

            result = predict_paint_damage(temp_path)
            return jsonify(result)
        except FileNotFoundError as error:
            return jsonify({"error": str(error)}), 503
        except RuntimeError as error:
            return jsonify({"error": str(error)}), 503
        except Exception as error:
            return jsonify({"error": "Paint prediction failed.", "details": str(error)}), 500
        finally:
            if temp_path and temp_path.exists():
                temp_path.unlink()

    return app


if __name__ == "__main__":
    create_app().run(debug=False, host="0.0.0.0", port=5000, use_reloader=False)
