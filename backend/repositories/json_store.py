import json
import os


class JsonStore:
    """Small JSON-file persistence adapter used by the current prototype.

    The repository layer treats this adapter like a database table. This keeps
    route code stable while allowing a production migration to MySQL/PostgreSQL.
    """

    def __init__(self, filename):
        self.path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "database", filename))

    def read_all(self):
        if not os.path.exists(self.path):
            return []
        try:
            with open(self.path, "r", encoding="utf-8") as file:
                return json.load(file)
        except Exception:
            return []

    def write_all(self, records):
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        with open(self.path, "w", encoding="utf-8") as file:
            json.dump(records, file, indent=2)

    def prepend(self, record, dedupe_key=None):
        records = self.read_all()
        if dedupe_key:
            records = [item for item in records if item.get(dedupe_key) != record.get(dedupe_key)]
        next_records = [record, *records]
        self.write_all(next_records)
        return record
