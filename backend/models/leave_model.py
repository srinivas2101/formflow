# models/leave_model.py
# Leave Request document structure for MongoDB

"""
Leave Request document stored in the 'leave_requests' MongoDB collection.

Workflow:
    Employee submits → Manager reviews → Approved / Rejected

Status transitions:
    Submitted → Under Review → Approved
                             → Rejected
"""

LEAVE_SCHEMA = {
    "employee_id":    str,   # links to users collection
    "employee_name":  str,
    "department":     str,
    "leave_type":     str,   # Casual | Sick | Annual | Emergency
    "start_date":     str,   # YYYY-MM-DD
    "end_date":       str,   # YYYY-MM-DD
    "reason":         str,
    "status":         str,   # Submitted | Under Review | Approved | Rejected
    "manager_remarks":str,
    "submitted_by":   str,   # user ObjectId string
    "created_at":     str,
    "updated_at":     str,
}
