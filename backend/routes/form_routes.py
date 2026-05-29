# routes/form_routes.py
# REST API routes for all form types

from fastapi import APIRouter, Depends, Query
from typing import Optional

from middleware.auth_middleware import get_current_user, require_role
from controllers.form_controller import (
    create_leave_request, get_leave_requests, get_leave_request,
    update_leave_request, delete_leave_request,
    create_feedback, get_feedbacks, get_feedback, update_feedback, delete_feedback,
    create_client_registration, get_client_registrations, get_client_registration,
    update_client_registration, delete_client_registration,
    create_onboarding, get_onboardings, get_onboarding,
    update_onboarding, delete_onboarding,
    get_activity_logs, get_analytics,
)
from schemas.schemas import (
    LeaveRequestCreate, LeaveRequestUpdate,
    FeedbackCreate, FeedbackUpdate,
    ClientRegistrationCreate, ClientRegistrationUpdate,
    OnboardingCreate, OnboardingUpdate,
)

router = APIRouter(tags=["Forms"])


# ── Leave Requests ────────────────────────────────────────────────────────────

@router.post("/leave-requests", summary="Submit a leave request (Employee)")
def submit_leave(data: LeaveRequestCreate, user=Depends(require_role("employee"))):
    return create_leave_request(data, user)

@router.get("/leave-requests", summary="Get leave requests")
def list_leaves(
    employee_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    user=Depends(get_current_user)
):
    return get_leave_requests(employee_id, status)

@router.get("/leave-requests/{req_id}", summary="Get a single leave request")
def get_leave(req_id: str, user=Depends(get_current_user)):
    return get_leave_request(req_id)

@router.put("/leave-requests/{req_id}", summary="Update leave request (Manager)")
def update_leave(req_id: str, data: LeaveRequestUpdate, user=Depends(require_role("manager", "admin"))):
    return update_leave_request(req_id, data, user)

@router.delete("/leave-requests/{req_id}", summary="Delete leave request")
def remove_leave(req_id: str, user=Depends(require_role("admin", "employee"))):
    return delete_leave_request(req_id)


# ── Feedback ──────────────────────────────────────────────────────────────────

@router.post("/feedback", summary="Submit feedback (Employee)")
def submit_feedback(data: FeedbackCreate, user=Depends(require_role("employee"))):
    return create_feedback(data, user)

@router.get("/feedback", summary="Get all feedback")
def list_feedback(employee_id: Optional[str] = Query(None), user=Depends(get_current_user)):
    return get_feedbacks(employee_id)

@router.get("/feedback/{fb_id}", summary="Get single feedback")
def get_fb(fb_id: str, user=Depends(get_current_user)):
    return get_feedback(fb_id)

@router.put("/feedback/{fb_id}", summary="Review feedback (Manager)")
def update_fb(fb_id: str, data: FeedbackUpdate, user=Depends(require_role("manager", "admin"))):
    return update_feedback(fb_id, data, user)

@router.delete("/feedback/{fb_id}", summary="Delete feedback")
def remove_fb(fb_id: str, user=Depends(require_role("admin"))):
    return delete_feedback(fb_id)


# ── Client Registrations ──────────────────────────────────────────────────────

@router.post("/client-registrations", summary="Create client registration (Manager)")
def submit_client(data: ClientRegistrationCreate, user=Depends(require_role("manager", "admin"))):
    return create_client_registration(data, user)

@router.get("/client-registrations", summary="Get client registrations")
def list_clients(status: Optional[str] = Query(None), user=Depends(get_current_user)):
    return get_client_registrations(status)

@router.get("/client-registrations/{reg_id}", summary="Get single client registration")
def get_client(reg_id: str, user=Depends(get_current_user)):
    return get_client_registration(reg_id)

@router.put("/client-registrations/{reg_id}", summary="Approve/Update client registration (Admin)")
def update_client(reg_id: str, data: ClientRegistrationUpdate, user=Depends(require_role("admin", "manager"))):
    return update_client_registration(reg_id, data, user)

@router.delete("/client-registrations/{reg_id}", summary="Delete client registration")
def remove_client(reg_id: str, user=Depends(require_role("admin"))):
    return delete_client_registration(reg_id)


# ── Onboarding ────────────────────────────────────────────────────────────────

@router.post("/onboarding", summary="Create onboarding record (Manager)")
def submit_onboarding(data: OnboardingCreate, user=Depends(require_role("manager", "admin"))):
    return create_onboarding(data, user)

@router.get("/onboarding", summary="Get onboarding records")
def list_onboarding(status: Optional[str] = Query(None), user=Depends(get_current_user)):
    return get_onboardings(status)

@router.get("/onboarding/{ob_id}", summary="Get single onboarding record")
def get_ob(ob_id: str, user=Depends(get_current_user)):
    return get_onboarding(ob_id)

@router.put("/onboarding/{ob_id}", summary="Update onboarding (Admin)")
def update_ob(ob_id: str, data: OnboardingUpdate, user=Depends(require_role("admin", "manager"))):
    return update_onboarding(ob_id, data, user)

@router.delete("/onboarding/{ob_id}", summary="Delete onboarding record")
def remove_ob(ob_id: str, user=Depends(require_role("admin"))):
    return delete_onboarding(ob_id)


# ── Activity Logs ─────────────────────────────────────────────────────────────

@router.get("/activity-logs", summary="Get activity logs (Admin/Manager)")
def activity(limit: int = Query(50), user=Depends(require_role("admin", "manager"))):
    return get_activity_logs(limit)


# ── Analytics ─────────────────────────────────────────────────────────────────

@router.get("/analytics", summary="Get analytics data (Admin)")
def analytics(user=Depends(require_role("admin"))):
    return get_analytics()
