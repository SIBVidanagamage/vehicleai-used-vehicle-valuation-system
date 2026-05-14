from datetime import datetime

from database.db import get_connection
from repositories.json_store import JsonStore
from werkzeug.security import check_password_hash, generate_password_hash


DEFAULT_ADMIN = {
    "id": "U-ADMIN",
    "name": "Admin Account",
    "email": "admin@vehicleai.com",
    "phone": "-",
    "role": "admin",
    "created_at": "2026-03-01T00:00:00Z",
    "date": "2026-03-01",
    "status": "active",
}


class UserRepository:
    """Repository for users.

    Current prototype: writes to SQL when configured, then falls back to
    saved_users.json. Production migration can replace this with a dedicated
    MySQL/PostgreSQL implementation.
    """

    def __init__(self):
        self.store = JsonStore("saved_users.json")

    def normalize(self, user, include_secret=False):
        created_at = user.get("created_at") or datetime.utcnow().isoformat() + "Z"
        normalized = {
            "id": user.get("id") or user.get("user_id") or f"U-{str(abs(hash(user.get('email', created_at))))[-6:]}",
            "name": user.get("name") or user.get("full_name") or "User Account",
            "email": str(user.get("email", "")).strip().lower(),
            "phone": user.get("phone") or "-",
            "role": user.get("role") or "client",
            "created_at": created_at,
            "date": user.get("date") or str(created_at)[:10],
            "status": user.get("status") or "active",
        }

        if include_secret and user.get("password_hash"):
            normalized["password_hash"] = user.get("password_hash")

        return normalized

    def public_user(self, user):
        public = dict(user)
        public.pop("password_hash", None)
        return public

    def merge(self, *groups):
        merged = [DEFAULT_ADMIN]
        for group in groups:
            merged.extend(group or [])

        seen = set()
        users = []
        for user in [self.normalize(item) for item in merged]:
            key = user.get("email") or user.get("id")
            if key in seen:
                continue
            seen.add(key)
            users.append(user)
        return users

    def save(self, user):
        normalized = self.normalize(user)
        file_record = self.normalize(user, include_secret=True)
        password_hash = user.get("password_hash", "")

        try:
            connection = get_connection()
            cursor = connection.cursor()
            cursor.execute(
                """
                INSERT INTO users (full_name, email, phone, password_hash, role, status)
                VALUES (%s, %s, %s, %s, %s, %s)
                ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), phone = VALUES(phone), status = VALUES(status)
                """,
                (
                    normalized["name"],
                    normalized["email"],
                    normalized["phone"],
                    password_hash or "seed-client-password-hash",
                    normalized["role"],
                    normalized["status"],
                ),
            )
            connection.commit()
            cursor.close()
            connection.close()
            normalized["storage"] = "database"
            print(f"User registered: {normalized['email']} (database)")
            return normalized
        except Exception as error:
            users = [item for item in self.store.read_all() if str(item.get("email", "")).strip().lower() != normalized["email"]]
            self.store.write_all([file_record, *users])
            normalized["storage"] = "file"
            normalized["database_error"] = str(error)
            print(f"User registered: {normalized['email']} (saved_users.json)")
            return normalized

    def list_all(self):
        file_users = self.store.read_all()
        print(f"Saved users loaded: {len(file_users)} from saved_users.json")

        try:
            connection = get_connection()
            cursor = connection.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT id, full_name AS name, email, phone, role, status, created_at
                FROM users
                ORDER BY created_at DESC
                """
            )
            db_users = cursor.fetchall()
            cursor.close()
            connection.close()
            return self.merge(db_users, file_users)
        except Exception:
            return self.merge(file_users)

    def find_by_email(self, email):
        normalized_email = str(email or "").strip().lower()

        try:
            connection = get_connection()
            cursor = connection.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT id, full_name AS name, email, phone, password_hash, role, status, created_at
                FROM users
                WHERE LOWER(email) = %s
                LIMIT 1
                """,
                (normalized_email,),
            )
            user = cursor.fetchone()
            cursor.close()
            connection.close()
            if user:
                return self.normalize(user, include_secret=True)
        except Exception:
            pass

        file_users = self.store.read_all()
        print(f"Saved users loaded: {len(file_users)} from saved_users.json")
        for user in file_users:
            if str(user.get("email", "")).strip().lower() == normalized_email:
                return self.normalize(user, include_secret=True)
        return None

    def email_exists(self, email):
        normalized_email = str(email or "").strip().lower()
        if normalized_email in {"user@vehicleai.com", "admin@vehicleai.com"}:
            print(f"Saved users loaded: default account available ({normalized_email})")
            return True
        return self.find_by_email(normalized_email) is not None

    def reset_password(self, email, password):
        normalized_email = str(email or "").strip().lower()
        password_hash = generate_password_hash(str(password or ""))

        try:
            connection = get_connection()
            cursor = connection.cursor()
            cursor.execute(
                """
                UPDATE users
                SET password_hash = %s
                WHERE LOWER(email) = %s
                """,
                (password_hash, normalized_email),
            )
            connection.commit()
            updated = cursor.rowcount
            cursor.close()
            connection.close()
            if updated:
                print(f"Password reset completed: {normalized_email} (database)")
                return {"success": True}
        except Exception:
            pass

        users = self.store.read_all()
        print(f"Saved users loaded: {len(users)} from saved_users.json")
        updated_users = []
        matched = False

        for user in users:
            if str(user.get("email", "")).strip().lower() == normalized_email:
                next_user = dict(user)
                next_user["password_hash"] = password_hash
                updated_users.append(next_user)
                matched = True
            else:
                updated_users.append(user)

        if not matched and normalized_email in {"user@vehicleai.com", "admin@vehicleai.com"}:
            is_admin = normalized_email == "admin@vehicleai.com"
            updated_users.insert(0, {
                "id": "U-ADMIN" if is_admin else "U-DEFAULT",
                "name": "Admin Account" if is_admin else "User Account",
                "email": normalized_email,
                "phone": "-" if is_admin else "+94 77 123 4567",
                "role": "admin" if is_admin else "client",
                "created_at": datetime.utcnow().isoformat() + "Z",
                "date": datetime.utcnow().date().isoformat(),
                "status": "active",
                "password_hash": password_hash,
            })
            matched = True

        if not matched:
            print(f"Login failed reason: password reset email not found ({normalized_email})")
            return {"success": False, "error": "Email address was not found."}

        self.store.write_all(updated_users)
        print(f"Password reset completed: {normalized_email} (saved_users.json)")
        return {"success": True}

    def authenticate_client(self, email, password):
        normalized_email = str(email or "").strip().lower()
        raw_password = str(password or "")

        if normalized_email == "user@vehicleai.com" and raw_password == "user123":
            print("Login matched registered user: default client")
            return {
                "user": {
                    "name": "User Account",
                    "email": "user@vehicleai.com",
                    "phone": "+94 77 123 4567",
                    "role": "client",
                }
            }

        user = self.find_by_email(normalized_email)
        if not user:
            print(f"Login failed reason: user not found ({normalized_email})")
            return {"error": "Invalid client credentials"}

        if user.get("role") != "client":
            print(f"Login failed reason: role is not client ({normalized_email})")
            return {"error": "Invalid client credentials"}

        if user.get("status") == "disabled":
            print(f"Login failed reason: account disabled ({normalized_email})")
            return {"error": "Account is disabled"}

        password_hash = user.get("password_hash")
        if not password_hash:
            print(f"Login failed reason: saved password hash missing ({normalized_email})")
            return {"error": "Invalid client credentials"}

        if check_password_hash(password_hash, raw_password):
            print(f"Login matched registered user: {normalized_email}")
            return {"user": self.public_user(user)}

        print(f"Login failed reason: password mismatch ({normalized_email})")
        return {"error": "Invalid client credentials"}

    def authenticate_admin(self, email, password):
        normalized_email = str(email or "").strip().lower()
        raw_password = str(password or "")

        if normalized_email == "admin@vehicleai.com" and raw_password == "admin123":
            print("Login matched registered user: default admin")
            return {
                "user": {
                    "name": "Admin Account",
                    "email": "admin@vehicleai.com",
                    "role": "admin",
                }
            }

        user = self.find_by_email(normalized_email)
        if not user:
            print(f"Login failed reason: admin user not found ({normalized_email})")
            return {"error": "Invalid admin credentials"}

        if user.get("role") != "admin":
            print(f"Login failed reason: role is not admin ({normalized_email})")
            return {"error": "Invalid admin credentials"}

        password_hash = user.get("password_hash")
        if password_hash and check_password_hash(password_hash, raw_password):
            print(f"Login matched registered user: {normalized_email}")
            return {"user": self.public_user(user)}

        print(f"Login failed reason: admin password mismatch ({normalized_email})")
        return {"error": "Invalid admin credentials"}
