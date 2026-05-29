# main.py
# FormFlow — FastAPI Application Entry Point
#
# Three-Tier Architecture:
#   Presentation Layer  → routes/ (HTTP endpoints)
#   Business Logic Layer→ controllers/ + services/ (CRUD, validation, auth)
#   Data Access Layer   → database/ + models/ (MongoDB)
#
# Run: uvicorn main:app --reload --port 8000
# Docs: http://localhost:8000/docs

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.auth_routes import router as auth_router
from routes.form_routes import router as form_router

# ── App Instance ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="FormFlow API",
    description="""
## FormFlow – Enterprise Workflow & Approval Management System

### Three-Tier Architecture
- **Presentation Layer** → FastAPI Routes (`routes/`)
- **Business Logic Layer** → Controllers + Services (`controllers/`, `services/`)
- **Data Access Layer** → MongoDB via PyMongo (`database/`, `models/`)

### Roles & Access
| Role     | Capabilities |
|----------|-------------|
| Employee | Submit leave requests, submit feedback, view own requests |
| Manager  | Approve/reject leaves, create client registrations and onboarding records |
| Admin    | Full access — user management, approvals, analytics, activity logs |

### Authentication
1. `POST /auth/login` → receive JWT token
2. Click **Authorize** → enter: `Bearer <your_token>`
3. All protected endpoints are now accessible

### Demo Accounts (see README for credentials)
- `employee@formflow.com` / `employee@formflow.com` / `admin@formflow.com`
    """,
    version="2.0.0",
    contact={"name": "FormFlow Dev Team", "email": "dev@formflow.io"},
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(form_router)


# ── Health Check ──────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"], summary="API health check")
def health_check():
    """Confirms the API is running. Use /docs for full Swagger documentation."""
    return {
        "status":  "ok",
        "app":     "FormFlow API",
        "version": "2.0.0",
        "docs":    "http://localhost:8000/docs",
    }


# ── Seed Demo Users on Startup ────────────────────────────────────────────────
@app.on_event("startup")
def seed_demo_users():
    """
    Creates 3 demo accounts if they don't exist.
    Safe to run multiple times — checks for existing emails first.
    Remove this block before deploying to production.
    """
    from database.mongo import users_collection
    from controllers.auth_controller import hash_password
    from utils.helpers import now_iso

    demo_users = [
        {
            "name":        "Arjun Kumar",
            "email":       "employee@formflow.com",
            "password":    "employee123",
            "role":        "employee",
            "employee_id": "EMP001",
            "department":  "Engineering",
        },
        {
            "name":        "Priya Sharma",
            "email":       "manager@formflow.com",
            "password":    "manager123",
            "role":        "manager",
            "employee_id": "MGR001",
            "department":  "Operations",
        },
        {
            "name":        "Admin User",
            "email":       "admin@formflow.com",
            "password":    "admin123",
            "role":        "admin",
            "employee_id": "ADM001",
            "department":  "Management",
        },
    ]

    for u in demo_users:
        if not users_collection.find_one({"email": u["email"]}):
            users_collection.insert_one({
                **u,
                "password":   hash_password(u["password"]),
                "created_at": now_iso(),
            })
            print(f"[Seed] Created demo user: {u['email']} ({u['role']})")
