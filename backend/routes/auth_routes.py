# routes/auth_routes.py
# Authentication and User Management routes
# Part of the Presentation Layer (Three-Tier Architecture)
#
# PUBLIC endpoints:
#   POST /auth/login   — Login (any role)
#   POST /auth/register — Self-registration (creates employee account only)
#
# PROTECTED endpoints (require valid JWT):
#   GET  /auth/me      — Current user info
#
# ADMIN-ONLY endpoints:
#   POST   /auth/users         — Create any role account
#   GET    /auth/users         — List all users
#   DELETE /auth/users/{id}    — Delete a user

from fastapi import APIRouter, Depends
from schemas.schemas import LoginRequest, PublicRegisterRequest, UserCreate
from controllers.auth_controller import login_user, register_user, get_all_users, delete_user
from middleware.auth_middleware import get_current_user, require_role

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", summary="Login and receive a JWT token")
def login(data: LoginRequest):
    """
    Authenticate with email + password.
    Returns a JWT access token valid for 24 hours.
    Frontend uses the `role` field to redirect to the correct dashboard.
    """
    return login_user(data)


@router.post(
    "/register",
    summary="Self-register as an Employee",
    description=(
        "**Public endpoint.** Creates a new account with role = **employee** automatically. "
        "Manager and Admin accounts can only be created by an Admin via `POST /auth/users`."
    ),
)
def public_register(data: PublicRegisterRequest):
    """
    Public self-registration.
    Role is always set to 'employee' — clients cannot escalate privileges.
    """
    admin_data = UserCreate(
        name=data.name,
        email=data.email,
        password=data.password,
        role="employee",
    )
    return register_user(admin_data)


@router.post(
    "/users",
    summary="Create a user account (Admin only)",
    description="Admin creates Employee, Manager, or Admin accounts with full control over role and department.",
)
def admin_create_user(data: UserCreate, _user: dict = Depends(require_role("admin"))):
    """Admin-only: create any role user account."""
    return register_user(data)


@router.get("/me", summary="Get current logged-in user info")
def get_me(user: dict = Depends(get_current_user)):
    """Returns the decoded JWT payload — user identity and role."""
    return {
        "user_id": user["sub"],
        "name":    user["name"],
        "role":    user["role"],
        "email":   user["email"],
    }


@router.get("/users", summary="Get all users (Admin only)")
def list_users(_user: dict = Depends(require_role("admin"))):
    """Returns all registered users (passwords excluded)."""
    return get_all_users()


@router.delete("/users/{user_id}", summary="Delete a user account (Admin only)")
def remove_user(user_id: str, _user: dict = Depends(require_role("admin"))):
    """Permanently deletes a user account."""
    return delete_user(user_id)
