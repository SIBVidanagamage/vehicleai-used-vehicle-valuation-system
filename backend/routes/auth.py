from flask import Blueprint, jsonify, request
from werkzeug.security import generate_password_hash
from utils.user_store import authenticate_admin_user, authenticate_client_user, reset_user_password, save_registered_user, user_email_exists
from utils.email_otp import clear_otp, generate_otp, require_verified_otp, save_otp, send_otp_email, verify_otp

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():
    data = request.get_json() or {}
    password_hash = generate_password_hash(data.get("password", ""))
    user = save_registered_user({
        "name": data.get("full_name", "User Account"),
        "email": data.get("email"),
        "phone": data.get("phone"),
        "role": "client",
        "password_hash": password_hash,
    })
    return jsonify({
        "user": user,
    })


@auth_bp.post("/login")
def login():
    data = request.get_json() or {}
    result = authenticate_client_user(data.get("email"), data.get("password"))
    if result.get("user"):
        return jsonify(result)
    return jsonify({"error": result.get("error", "Invalid client credentials")}), 401


@auth_bp.post("/admin-login")
def admin_login():
    data = request.get_json() or {}
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", "")).strip()
    result = authenticate_admin_user(email, password)
    if result.get("user"):
        return jsonify(result)
    return jsonify({"error": result.get("error", "Invalid admin credentials")}), 401


@auth_bp.post("/forgot-password/check-email")
def check_forgot_password_email():
    data = request.get_json() or {}
    email = str(data.get("email", "")).strip().lower()
    if not email:
        return jsonify({"error": "Email address is required."}), 400

    if not user_email_exists(email):
        return jsonify({"error": "Email address was not found."}), 404

    return jsonify({
        "exists": True,
        "message": "Email address exists.",
    })


@auth_bp.post("/forgot-password/send-otp")
def send_forgot_password_otp():
    data = request.get_json() or {}
    email = str(data.get("email", "")).strip().lower()
    if not email:
        return jsonify({"error": "Email address is required."}), 400

    if not user_email_exists(email):
        return jsonify({"error": "Email address was not found."}), 404

    otp = generate_otp()
    result = send_otp_email(email, otp)
    if not result.get("success"):
        return jsonify({"error": result.get("error", "Failed to send OTP email.")}), 503

    save_otp(email, otp)
    response = {
        "success": True,
        "message": result.get("message", "OTP sent to your registered email address."),
        "expires_in_seconds": 600,
    }
    if result.get("development"):
        response["development"] = True
        response["dev_otp"] = result.get("dev_otp")

    return jsonify(response)


@auth_bp.post("/forgot-password/verify-otp")
def verify_forgot_password_otp():
    data = request.get_json() or {}
    email = str(data.get("email", "")).strip().lower()
    otp = str(data.get("otp", "")).strip()

    if not email:
        return jsonify({"error": "Email address is required."}), 400

    if not otp:
        return jsonify({"error": "OTP code is required."}), 400

    result = verify_otp(email, otp)
    if not result.get("success"):
        return jsonify({"error": result.get("error", "Invalid OTP code.")}), 400

    return jsonify({"success": True, "message": "OTP verified successfully."})


@auth_bp.post("/forgot-password/reset")
def reset_forgot_password():
    data = request.get_json() or {}
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not email:
        return jsonify({"error": "Email address is required."}), 400

    if len(password) < 6:
        return jsonify({"error": "New password must be at least 6 characters."}), 400

    otp_result = require_verified_otp(email)
    if not otp_result.get("success"):
        return jsonify({"error": otp_result.get("error", "Please verify OTP before resetting password.")}), 403

    result = reset_user_password(email, password)
    if not result.get("success"):
        return jsonify({"error": result.get("error", "Password reset failed.")}), 404

    clear_otp(email)
    return jsonify({
        "success": True,
        "message": "Password reset successfully.",
    })
