import os
import random
import smtplib
import time
from email.message import EmailMessage


_otp_store = {}
OTP_TTL_SECONDS = 10 * 60


def generate_otp():
    return str(random.randint(100000, 999999))


def save_otp(email, otp):
    _otp_store[email] = {
        "otp": otp,
        "expires_at": time.time() + OTP_TTL_SECONDS,
        "verified": False,
    }


def verify_otp(email, otp):
    record = _otp_store.get(email)
    if not record:
        return {"success": False, "error": "OTP was not requested or has expired."}

    if time.time() > record["expires_at"]:
        _otp_store.pop(email, None)
        return {"success": False, "error": "OTP has expired. Please request a new code."}

    if str(record["otp"]) != str(otp).strip():
        return {"success": False, "error": "Invalid OTP code."}

    record["verified"] = True
    return {"success": True}


def require_verified_otp(email):
    record = _otp_store.get(email)
    if not record or not record.get("verified"):
        return {"success": False, "error": "Please verify OTP before resetting password."}

    if time.time() > record["expires_at"]:
        _otp_store.pop(email, None)
        return {"success": False, "error": "OTP has expired. Please request a new code."}

    return {"success": True}


def clear_otp(email):
    _otp_store.pop(email, None)


def _env_value(name, default=""):
    return str(os.getenv(name, default) or "").strip()


def _is_development_mode():
    environment = _env_value("APP_ENV") or _env_value("FLASK_ENV") or _env_value("ENV")
    if environment:
        return environment.lower() in {"development", "dev", "local", "test"}
    return os.getenv("FLASK_DEBUG") == "1" or not os.getenv("RENDER") and not os.getenv("RAILWAY_ENVIRONMENT")


def send_otp_email(to_email, otp):
    host = _env_value("SMTP_HOST")
    port_value = _env_value("SMTP_PORT", "587")
    username = _env_value("SMTP_USER")
    password = _env_value("SMTP_PASSWORD")
    sender = _env_value("SMTP_FROM")
    use_tls = _env_value("SMTP_USE_TLS", "true").lower() != "false"

    if host:
        print("SMTP_HOST loaded")
    if username:
        print("SMTP_USER loaded")

    missing = [name for name, value in {
        "SMTP_HOST": host,
        "SMTP_PORT": port_value,
        "SMTP_USER": username,
        "SMTP_PASSWORD": password,
        "SMTP_FROM": sender,
    }.items() if not value]

    if missing:
        print(f"SMTP config missing: {', '.join(missing)}")
        if _is_development_mode():
            print(f"DEV OTP for {to_email}: {otp}")
            return {
                "success": True,
                "development": True,
                "message": "Development mode: OTP generated successfully.",
                "dev_otp": otp,
            }

        return {
            "success": False,
            "error": f"SMTP is not configured. Missing: {', '.join(missing)}.",
        }

    try:
        port = int(port_value)
    except ValueError:
        return {"success": False, "error": "SMTP_PORT must be a valid number."}

    message = EmailMessage()
    message["Subject"] = "VehicleAI password reset OTP"
    message["From"] = sender
    message["To"] = to_email
    message.set_content(
        "\n".join([
            "Your VehicleAI password reset OTP is:",
            "",
            otp,
            "",
            "This code expires in 10 minutes.",
            "If you did not request this reset, you can ignore this email.",
        ])
    )

    try:
        print(f"Sending OTP email to {to_email}")
        with smtplib.SMTP(host, port, timeout=20) as smtp:
            if use_tls:
                smtp.starttls()
            smtp.login(username, password)
            smtp.send_message(message)
        print("OTP email sent successfully")
        return {"success": True}
    except Exception as error:
        return {"success": False, "error": f"Failed to send OTP email: {error}"}
