# models/client_registration_model.py
# Client Registration document structure for MongoDB

"""
Client Registration document stored in 'client_registrations' collection.

Workflow:
    Manager creates → Admin approves

Status transitions:
    Draft → Verification Pending → Approved → Client Onboarded
"""

CLIENT_REGISTRATION_SCHEMA = {
    "client_name":       str,
    "company_name":      str,
    "contact_email":     str,
    "phone_number":      str,
    "project_type":      str,   # Web Dev | Mobile App | Data Analytics | Consulting | Other
    "estimated_budget":  str,
    "priority":          str,   # Low | Medium | High
    "notes":             str,
    "approval_status":   str,   # Draft | Verification Pending | Approved | Client Onboarded
    "admin_remarks":     str,
    "created_by":        str,   # manager name
    "created_at":        str,
    "updated_at":        str,
}
