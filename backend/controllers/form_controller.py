# controllers/form_controller.py
# Business Logic Layer — CRUD operations for all form types

from fastapi import HTTPException
from bson import ObjectId
from typing import Optional

from database.mongo import (
    leave_requests_collection, feedback_collection,
    client_reg_collection, onboarding_collection, activity_logs_collection
)
from schemas.schemas import (
    LeaveRequestCreate, LeaveRequestUpdate,
    FeedbackCreate, FeedbackUpdate,
    ClientRegistrationCreate, ClientRegistrationUpdate,
    OnboardingCreate, OnboardingUpdate,
)
from services.activity_service import log_activity
from utils.helpers import serialize_doc, serialize_list, now_iso


# ═══════════════════════════════════════════════════════
#  LEAVE REQUESTS
# ═══════════════════════════════════════════════════════

def create_leave_request(data: LeaveRequestCreate, user: dict) -> dict:
    doc = {
        **data.model_dump(),
        "status":          "Submitted",
        "manager_remarks": "",
        "submitted_by":    user["sub"],
        "created_at":      now_iso(),
        "updated_at":      now_iso(),
    }
    result = leave_requests_collection.insert_one(doc)
    doc["_id"] = result.inserted_id
    log_activity(user["name"], f"Submitted leave request ({data.leave_type})", "leave_request", str(result.inserted_id), user["role"])
    return serialize_doc(doc)


def get_leave_requests(employee_id: Optional[str] = None, status: Optional[str] = None) -> list:
    query = {}
    if employee_id:
        query["employee_id"] = employee_id
    if status:
        query["status"] = status
    return serialize_list(list(leave_requests_collection.find(query).sort("created_at", -1)))


def get_leave_request(req_id: str) -> dict:
    doc = leave_requests_collection.find_one({"_id": ObjectId(req_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Leave request not found")
    return serialize_doc(doc)


def update_leave_request(req_id: str, data: LeaveRequestUpdate, user: dict) -> dict:
    update_fields = {k: v for k, v in data.model_dump().items() if v is not None}
    update_fields["updated_at"] = now_iso()
    result = leave_requests_collection.update_one(
        {"_id": ObjectId(req_id)},
        {"$set": update_fields}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Leave request not found")

    if data.status:
        log_activity(user["name"], f"Updated leave request status to {data.status}", "leave_request", req_id, user["role"])

    return get_leave_request(req_id)


def delete_leave_request(req_id: str) -> dict:
    result = leave_requests_collection.delete_one({"_id": ObjectId(req_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Leave request not found")
    return {"message": "Leave request deleted"}


# ═══════════════════════════════════════════════════════
#  FEEDBACK FORMS
# ═══════════════════════════════════════════════════════

def create_feedback(data: FeedbackCreate, user: dict) -> dict:
    doc = {
        **data.model_dump(),
        "status":          "Submitted",
        "manager_remarks": "",
        "submitted_by":    user["sub"],
        "created_at":      now_iso(),
        "updated_at":      now_iso(),
    }
    result = feedback_collection.insert_one(doc)
    doc["_id"] = result.inserted_id
    log_activity(user["name"], f"Submitted feedback ({data.feedback_category})", "feedback", str(result.inserted_id), user["role"])
    return serialize_doc(doc)


def get_feedbacks(employee_id: Optional[str] = None) -> list:
    query = {}
    if employee_id:
        query["employee_id"] = employee_id
    return serialize_list(list(feedback_collection.find(query).sort("created_at", -1)))


def get_feedback(fb_id: str) -> dict:
    doc = feedback_collection.find_one({"_id": ObjectId(fb_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return serialize_doc(doc)


def update_feedback(fb_id: str, data: FeedbackUpdate, user: dict) -> dict:
    update_fields = {k: v for k, v in data.model_dump().items() if v is not None}
    update_fields["updated_at"] = now_iso()
    result = feedback_collection.update_one({"_id": ObjectId(fb_id)}, {"$set": update_fields})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Feedback not found")
    log_activity(user["name"], f"Reviewed feedback", "feedback", fb_id, user["role"])
    return get_feedback(fb_id)


def delete_feedback(fb_id: str) -> dict:
    result = feedback_collection.delete_one({"_id": ObjectId(fb_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return {"message": "Feedback deleted"}


# ═══════════════════════════════════════════════════════
#  CLIENT REGISTRATIONS
# ═══════════════════════════════════════════════════════

def create_client_registration(data: ClientRegistrationCreate, user: dict) -> dict:
    doc = {
        **data.model_dump(),
        "approval_status": "Draft",
        "admin_remarks":   "",
        "created_by":      user["name"],
        "created_at":      now_iso(),
        "updated_at":      now_iso(),
    }
    result = client_reg_collection.insert_one(doc)
    doc["_id"] = result.inserted_id
    log_activity(user["name"], f"Created client registration for {data.company_name}", "client_registration", str(result.inserted_id), user["role"])
    return serialize_doc(doc)


def get_client_registrations(status: Optional[str] = None) -> list:
    query = {"approval_status": status} if status else {}
    return serialize_list(list(client_reg_collection.find(query).sort("created_at", -1)))


def get_client_registration(reg_id: str) -> dict:
    doc = client_reg_collection.find_one({"_id": ObjectId(reg_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Client registration not found")
    return serialize_doc(doc)


def update_client_registration(reg_id: str, data: ClientRegistrationUpdate, user: dict) -> dict:
    update_fields = {k: v for k, v in data.model_dump().items() if v is not None}
    update_fields["updated_at"] = now_iso()
    result = client_reg_collection.update_one({"_id": ObjectId(reg_id)}, {"$set": update_fields})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Client registration not found")
    if data.approval_status:
        log_activity(user["name"], f"Updated client registration to {data.approval_status}", "client_registration", reg_id, user["role"])
    return get_client_registration(reg_id)


def delete_client_registration(reg_id: str) -> dict:
    result = client_reg_collection.delete_one({"_id": ObjectId(reg_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Client registration not found")
    return {"message": "Client registration deleted"}


# ═══════════════════════════════════════════════════════
#  EMPLOYEE ONBOARDING
# ═══════════════════════════════════════════════════════

def create_onboarding(data: OnboardingCreate, user: dict) -> dict:
    doc = {
        **data.model_dump(),
        "approval_status": "Documents Pending",
        "admin_remarks":   "",
        "created_by":      user["name"],
        "created_at":      now_iso(),
        "updated_at":      now_iso(),
    }
    result = onboarding_collection.insert_one(doc)
    doc["_id"] = result.inserted_id
    log_activity(user["name"], f"Created onboarding for {data.candidate_name}", "onboarding", str(result.inserted_id), user["role"])
    return serialize_doc(doc)


def get_onboardings(status: Optional[str] = None) -> list:
    query = {"approval_status": status} if status else {}
    return serialize_list(list(onboarding_collection.find(query).sort("created_at", -1)))


def get_onboarding(ob_id: str) -> dict:
    doc = onboarding_collection.find_one({"_id": ObjectId(ob_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Onboarding not found")
    return serialize_doc(doc)


def update_onboarding(ob_id: str, data: OnboardingUpdate, user: dict) -> dict:
    update_fields = {k: v for k, v in data.model_dump().items() if v is not None}
    update_fields["updated_at"] = now_iso()
    result = onboarding_collection.update_one({"_id": ObjectId(ob_id)}, {"$set": update_fields})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Onboarding not found")
    if data.approval_status:
        log_activity(user["name"], f"Updated onboarding to {data.approval_status}", "onboarding", ob_id, user["role"])
    return get_onboarding(ob_id)


def delete_onboarding(ob_id: str) -> dict:
    result = onboarding_collection.delete_one({"_id": ObjectId(ob_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Onboarding not found")
    return {"message": "Onboarding record deleted"}


# ═══════════════════════════════════════════════════════
#  ACTIVITY LOGS
# ═══════════════════════════════════════════════════════

def get_activity_logs(limit: int = 50) -> list:
    logs = list(activity_logs_collection.find().sort("created_at", -1).limit(limit))
    return serialize_list(logs)


# ═══════════════════════════════════════════════════════
#  ANALYTICS (Admin)
# ═══════════════════════════════════════════════════════

def get_analytics() -> dict:
    leave_total    = leave_requests_collection.count_documents({})
    leave_pending  = leave_requests_collection.count_documents({"status": "Submitted"})
    leave_approved = leave_requests_collection.count_documents({"status": "Approved"})
    leave_rejected = leave_requests_collection.count_documents({"status": "Rejected"})

    client_total    = client_reg_collection.count_documents({})
    client_pending  = client_reg_collection.count_documents({"approval_status": "Verification Pending"})
    client_approved = client_reg_collection.count_documents({"approval_status": "Approved"})

    ob_total    = onboarding_collection.count_documents({})
    ob_complete = onboarding_collection.count_documents({"approval_status": "Completed"})

    feedback_total = feedback_collection.count_documents({})

    return {
        "leave":     {"total": leave_total, "pending": leave_pending, "approved": leave_approved, "rejected": leave_rejected},
        "clients":   {"total": client_total, "pending": client_pending, "approved": client_approved},
        "onboarding":{"total": ob_total, "completed": ob_complete},
        "feedback":  {"total": feedback_total},
        "total_forms": leave_total + client_total + ob_total + feedback_total,
    }
