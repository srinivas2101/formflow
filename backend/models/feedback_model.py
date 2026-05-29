# models/feedback_model.py
# Feedback Form document structure for MongoDB

"""
Feedback document stored in the 'feedback_forms' MongoDB collection.

Workflow:
    Employee submits → Manager reviews

Status transitions:
    Submitted → Under Review → Reviewed
"""

FEEDBACK_SCHEMA = {
    "employee_id":       str,
    "employee_name":     str,
    "department":        str,
    "feedback_category": str,   # Work Environment | Management | Process | Tools | Other
    "rating":            int,   # 1–5
    "feedback_message":  str,
    "status":            str,   # Submitted | Under Review | Reviewed
    "manager_remarks":   str,
    "submitted_by":      str,
    "created_at":        str,
    "updated_at":        str,
}
