import os
import mysql.connector


def get_connection():
    """Return a SQL connection for production-ready repository persistence.

    VehicleAI currently falls back to local JSON files when this connection is
    unavailable. Configure the MYSQL_* environment variables for MySQL; the
    repository interfaces are designed so a PostgreSQL adapter can replace this
    connection layer in production without changing API routes.
    """
    return mysql.connector.connect(
        host=os.getenv("MYSQL_HOST", "localhost"),
        user=os.getenv("MYSQL_USER", "root"),
        password=os.getenv("MYSQL_PASSWORD", ""),
        database=os.getenv("MYSQL_DATABASE", "vehicleai"),
        connection_timeout=2,
    )
