# schemas/schemas.py
# Pydantic v2 request/response schemas for all API endpoints
# Part of the Business Logic Layer (Three-Tier Architecture)

from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Literal
from datetime import date


# ── Auth Schemas ──────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    """Credentials for logging in."""
    email:    EmailStr
    password: str

    model_config = {
        "json_schema_extra": {
            "example": {"email": "user@company.com", "password": "yourpassword"}
        }
    }


class PublicRegisterRequest(BaseModel):
    """
    Self-registration schema — public endpoint.
    Role is always enforced as 'employee' server-side.
    """
    name:     str       = Field(..., min_length=2, description="Full name")
    email:    EmailStr
    password: str       = Field(..., min_length=6, description="Min 6 characters")

    model_config = {
        "json_schema_extra": {
            "example": {
                "name": "Arjun Mehta",
                "email": "arjun@company.com",
                "password": "securepass123"
            }
        }
    }


class UserCreate(BaseModel):
    """
    Admin-only user creation schema.
    Supports all roles: employee, manager, admin.
    """
    name:        str                                         = Field(..., min_length=2)
    email:       EmailStr
    password:    str                                         = Field(..., min_length=6)
    role:        Literal["employee", "manager", "admin"]    = "employee"
    employee_id: Optional[str]                              = None
    department:  Optional[str]                              = None

    model_config = {
        "json_schema_extra": {
            "example": {
                "name": "Priya Sharma",
                "email": "priya@company.com",
                "password": "manager123",
                "role": "manager",
                "employee_id": "MGR002",
                "department": "Operations"
            }
        }
    }


class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    role:         str
    name:         str
    user_id:      str


class UserResponse(BaseModel):
    id:          str
    name:        str
    email:       str
    role:        str
    employee_id: Optional[str] = None
    department:  Optional[str] = None
    created_at:  Optional[str] = None


# ── Leave Request Schemas ─────────────────────────────────────────────────────

class LeaveRequestCreate(BaseModel):
    """Submitted by employees to request leave."""
    employee_id:   str
    employee_name: str
    department:    str
    leave_type:    Literal["Casual Leave", "Sick Leave", "Annual Leave", "Emergency Leave"]
    start_date:    str
    end_date:      str
    reason:        str = Field(..., min_length=5)

    model_config = {
        "json_schema_extra": {
            "example": {
                "employee_id":   "EMP001",
                "employee_name": "Arjun Kumar",
                "department":    "Engineering",
                "leave_type":    "Annual Leave",
                "start_date":    "2024-08-01",
                "end_date":      "2024-08-05",
                "reason":        "Annual family vacation"
            }
        }
    }


class LeaveRequestUpdate(BaseModel):
    """Used by Manager to approve/reject a leave request."""
    status:          Optional[Literal["Submitted", "Under Review", "Approved", "Rejected"]] = None
    manager_remarks: Optional[str] = None


# ── Feedback Schemas ──────────────────────────────────────────────────────────

class FeedbackCreate(BaseModel):
    """Submitted by employees to share feedback."""
    employee_id:       str
    employee_name:     str
    department:        str
    feedback_category: Literal["Work Environment", "Management", "Process", "Tools", "Other"]
    rating:            int = Field(..., ge=1, le=5, description="Rating from 1 (Poor) to 5 (Excellent)")
    feedback_message:  str = Field(..., min_length=10)


class FeedbackUpdate(BaseModel):
    """Used by Manager to mark feedback as reviewed."""
    status:          Optional[Literal["Submitted", "Under Review", "Reviewed"]] = None
    manager_remarks: Optional[str] = None


# ── Client Registration Schemas ───────────────────────────────────────────────

class ClientRegistrationCreate(BaseModel):
    """Created by Manager to register a new client."""
    client_name:      str
    company_name:     str
    contact_email:    EmailStr
    phone_number:     str
    project_type:     Literal["Web Development", "Mobile App", "Data Analytics", "Consulting", "Other"]
    estimated_budget: str
    priority:         Literal["Low", "Medium", "High"]
    notes:            Optional[str] = None

    model_config = {
        "json_schema_extra": {
            "example": {
                "client_name":      "John Smith",
                "company_name":     "Tech Corp Ltd",
                "contact_email":    "john@techcorp.com",
                "phone_number":     "+91 9876543210",
                "project_type":     "Web Development",
                "estimated_budget": "₹5,00,000",
                "priority":         "High",
                "notes":            "Urgent project, needs start ASAP"
            }
        }
    }


class ClientRegistrationUpdate(BaseModel):
    """Used by Admin to approve or update client registration status."""
    approval_status: Optional[Literal["Draft", "Verification Pending", "Approved", "Client Onboarded"]] = None
    admin_remarks:   Optional[str] = None


# ── Employee Onboarding Schemas ───────────────────────────────────────────────

class OnboardingCreate(BaseModel):
    """Created by Manager to initiate employee onboarding."""
    candidate_name:      str
    role:                str
    department:          str
    joining_date:        str
    employee_id:         str
    laptop_assigned:     bool = False
    documents_submitted: bool = False
    training_status:     Literal["Not Started", "In Progress", "Completed"] = "Not Started"


class OnboardingUpdate(BaseModel):
    """Used by Admin to update onboarding status and checklist."""
    approval_status:     Optional[Literal["Documents Pending", "Training Pending", "Completed", "Rejected"]] = None
    laptop_assigned:     Optional[bool] = None
    documents_submitted: Optional[bool] = None
    training_status:     Optional[Literal["Not Started", "In Progress", "Completed"]] = None
    admin_remarks:       Optional[str] = None
