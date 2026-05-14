from repositories.report_repository import ReportRepository


_reports = ReportRepository()


def save_prediction_record(payload, prediction):
    """Compatibility wrapper for existing prediction route."""
    return _reports.save_prediction_record(payload, prediction)


def save_prediction_record_to_file(payload, prediction):
    """Compatibility wrapper for JSON fallback persistence."""
    return _reports.save_prediction_record_to_file(payload, prediction)


def get_reports_from_db():
    """Compatibility wrapper for existing report/admin routes."""
    return _reports.list_all()


def get_report_from_db(report_id):
    """Compatibility wrapper for existing report route."""
    return _reports.find_by_id(report_id)
