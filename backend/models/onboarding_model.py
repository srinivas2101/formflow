# models/onboarding_model.py
# Employee Onboarding document structure for MongoDB

"""
Onboarding document stored in 'onboarding_forms' MongoDB collection.

Workflow:
    Manager creates → Admin approves

Status transitions:
    Documents Pending → Training Pending → Completed
                                         → Rejected
"""

ONBOARDING_SCHEMA = {
    "candidate_name":      str,
    "role":                str,
    "department":          str,
    "joining_date":        str,   # YYYY-MM-DD
    "employee_id":         str,
    "laptop_assigned":     bool,
    "documents_submitted": bool,
    "training_status":     str,   # Not Started | In Progress | Completed
    "approval_status":     str,   # Documents Pending | Training Pending | Completed | Rejected
    "admin_remarks":       str,
    "created_by":          str,
    "created_at":          str,
    "updated_at":          str,
}
