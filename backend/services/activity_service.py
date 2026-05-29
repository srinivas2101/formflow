# services/activity_service.py
# Centralized activity log writer for all workflow actions

from database.mongo import activity_logs_collection
from utils.helpers import now_iso


def log_activity(actor: str, action: str, target_type: str, target_id: str = "", role: str = ""):
    """
    Write an activity log entry.

    Args:
        actor:       Name or ID of the user performing the action
        action:      Human-readable description, e.g. "Submitted leave request"
        target_type: Type of object, e.g. "leave_request", "user"
        target_id:   MongoDB ID of the affected document
        role:        Role of the actor
    """
    activity_logs_collection.insert_one({
        "actor":       actor,
        "role":        role,
        "action":      action,
        "target_type": target_type,
        "target_id":   target_id,
        "created_at":  now_iso(),
    })
