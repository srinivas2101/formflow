# FormFlow – Enterprise Workflow & Approval Management System

> A full-stack enterprise workflow application built with **React.js**, **FastAPI**, and **MongoDB**, following clean **Three-Tier Architecture** and **MVC** principles.

---

## Project Overview

FormFlow is a digital workflow management system where employees submit leave requests and feedback, managers approve and create registrations, and admins oversee the entire system with analytics and user management.

---

## Features

### Employee Portal
- Submit Leave Requests (Casual, Sick, Annual, Emergency)
- Submit Feedback with ratings and categories
- View all personal submissions and their status
- See manager remarks on approved/rejected requests

### Manager Portal
- Approve or Reject employee leave requests with remarks
- Create Client Registrations (forwarded to Admin for approval)
- Create Employee Onboarding records
- View team activity timeline

### Admin Portal
- Full system analytics with charts (Recharts)
- User Management — Create, view, delete any user account
- Workflow Monitor — View all submissions across all types
- Client Registration Approval
- Onboarding Approval
- Activity Logs — Full audit trail of all actions

### Authentication
- JWT-based login for all roles
- Role-based access control (Employee / Manager / Admin)
- Protected routes — unauthorized access redirected automatically
- Session persisted across browser refresh
- Public self-registration (creates Employee accounts only)

---

## Tech Stack

| Layer                | Technology            |
|---------------------|-----------------------|
| Frontend            | React.js 18, Vite     |
| Routing             | React Router v6       |
| HTTP Client         | Axios                 |
| Notifications       | React Hot Toast       |
| Charts              | Recharts              |
| Backend             | FastAPI (Python 3.11+)|
| Authentication      | JWT (python-jose)     |
| Password Hashing    | bcrypt (passlib)      |
| Data Validation     | Pydantic v2           |
| Database            | MongoDB               |
| DB Driver           | PyMongo               |
| API Docs            | Swagger / OpenAPI     |

---

## Architecture

```
Three-Tier Architecture
┌─────────────────────────────────────────────┐
│  Presentation Layer                          │
│  React.js UI — Components, Pages, Routes     │
│  Communicates via Axios HTTP calls           │
└────────────────────┬────────────────────────┘
                     │ HTTP (REST API)
┌────────────────────▼────────────────────────┐
│  Business Logic Layer                        │
│  FastAPI — Routes, Controllers, Services     │
│  JWT Auth, Role checks, Pydantic validation  │
└────────────────────┬────────────────────────┘
                     │ PyMongo queries
┌────────────────────▼────────────────────────┐
│  Data Access Layer                           │
│  MongoDB — Collections, Indexes, Documents   │
│  models/ defines document schemas            │
└─────────────────────────────────────────────┘
```

### Request Flow
```
React UI → Axios → FastAPI Route → Controller → Service → MongoDB
                                                               ↓
React UI ← JSON  ← FastAPI Route ← Controller ← Service ← Result
```

---

## Folder Structure

```
formflow/
├── README.md
│
├── backend/
│   ├── main.py                        ← App entry point, CORS, routers
│   ├── requirements.txt
│   ├── .env.example
│   │
│   ├── models/                        ← Document schemas (Data Access Layer)
│   │   ├── user_model.py
│   │   ├── leave_model.py
│   │   ├── feedback_model.py
│   │   ├── client_registration_model.py
│   │   └── onboarding_model.py
│   │
│   ├── schemas/                       ← Pydantic request/response schemas
│   │   └── schemas.py
│   │
│   ├── database/                      ← MongoDB connection + collections
│   │   └── mongo.py
│   │
│   ├── middleware/                    ← JWT auth dependency
│   │   └── auth_middleware.py
│   │
│   ├── routes/                        ← HTTP route definitions (thin layer)
│   │   ├── auth_routes.py
│   │   └── form_routes.py
│   │
│   ├── controllers/                   ← Business logic (CRUD operations)
│   │   ├── auth_controller.py
│   │   └── form_controller.py
│   │
│   ├── services/                      ← Shared services
│   │   └── activity_service.py
│   │
│   └── utils/
│       ├── helpers.py                 ← Serialize, timestamp helpers
│       └── jwt_handler.py             ← Token creation & verification
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    │
    └── src/
        ├── App.jsx                    ← Root component with providers
        ├── main.jsx                   ← ReactDOM entry point
        │
        ├── assets/styles/
        │   └── global.css             ← Design system, all CSS
        │
        ├── context/
        │   └── AuthContext.jsx        ← Global auth state (login/logout)
        │
        ├── routes/
        │   └── AppRoutes.jsx          ← All routes with role protection
        │
        ├── layouts/
        │   ├── EmployeeLayout.jsx
        │   ├── ManagerLayout.jsx
        │   └── AdminLayout.jsx
        │
        ├── components/common/
        │   ├── Sidebar.jsx            ← Role-specific navigation
        │   ├── Header.jsx             ← Page header
        │   └── index.jsx              ← StatCard, StatusBadge, Loader, etc.
        │
        ├── pages/
        │   ├── auth/
        │   │   ├── LoginPage.jsx
        │   │   └── RegisterPage.jsx
        │   ├── employee/
        │   │   ├── Dashboard.jsx
        │   │   ├── LeaveForm.jsx
        │   │   ├── FeedbackForm.jsx
        │   │   └── MyRequests.jsx
        │   ├── manager/
        │   │   ├── Dashboard.jsx
        │   │   ├── LeaveApproval.jsx
        │   │   ├── ClientRegistration.jsx
        │   │   ├── OnboardingForm.jsx
        │   │   └── TeamActivity.jsx
        │   └── admin/
        │       ├── Dashboard.jsx
        │       ├── UserManagement.jsx
        │       ├── WorkflowMonitor.jsx
        │       ├── ClientApproval.jsx
        │       ├── OnboardingApproval.jsx
        │       └── ActivityLogs.jsx
        │
        ├── services/
        │   └── api.js                 ← Axios instance + all API functions
        │
        └── utils/
            └── helpers.js
```

---

## Quick Start

### Prerequisites
- Node.js v18+
- Python 3.11+
- MongoDB (local or Atlas)

---

## Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
source venv/bin/activate      # macOS/Linux
venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at: **http://localhost:8000**
Swagger docs at: **http://localhost:8000/docs**

---

## Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# VITE_API_URL=http://localhost:8000

# Start development server
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## MongoDB Setup

### Option A — Local MongoDB
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows — start from Services panel
```
Database `formflow_db` is created automatically.

### Option B — MongoDB Atlas (Cloud, Free)
1. Create free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Get connection string
3. Set in `backend/.env`: `MONGODB_URI=mongodb+srv://...`

---

## Environment Variables

### Backend — `backend/.env`
| Variable            | Default                        | Description               |
|---------------------|--------------------------------|---------------------------|
| `MONGODB_URI`       | `mongodb://localhost:27017`    | MongoDB connection string |
| `DATABASE_NAME`     | `formflow_db`                  | Database name             |
| `JWT_SECRET`        | (change this!)                 | JWT signing secret        |
| `JWT_ALGORITHM`     | `HS256`                        | JWT algorithm             |
| `JWT_EXPIRE_MINUTES`| `1440`                         | Token expiry (24 hours)   |

### Frontend — `frontend/.env`
| Variable       | Default                   | Description        |
|----------------|---------------------------|--------------------|
| `VITE_API_URL` | `http://localhost:8000`   | Backend API URL    |

---

## API Endpoints

Base URL: `http://localhost:8000`

### Authentication
| Method | Endpoint           | Auth     | Description                      |
|--------|--------------------|----------|----------------------------------|
| POST   | `/auth/login`      | Public   | Login → returns JWT token         |
| POST   | `/auth/register`   | Public   | Self-register as employee         |
| POST   | `/auth/users`      | Admin    | Create any-role user account      |
| GET    | `/auth/me`         | Any role | Get current user info             |
| GET    | `/auth/users`      | Admin    | List all users                    |
| DELETE | `/auth/users/{id}` | Admin    | Delete a user                     |

### Leave Requests
| Method | Endpoint                    | Auth              | Description              |
|--------|-----------------------------|-------------------|--------------------------|
| POST   | `/leave-requests`           | Employee          | Submit a leave request   |
| GET    | `/leave-requests`           | Any               | List leave requests       |
| GET    | `/leave-requests/{id}`      | Any               | Get single leave request  |
| PUT    | `/leave-requests/{id}`      | Manager / Admin   | Approve / Reject          |
| DELETE | `/leave-requests/{id}`      | Employee / Admin  | Delete request            |

### Feedback
| Method | Endpoint          | Auth            | Description         |
|--------|-------------------|-----------------|---------------------|
| POST   | `/feedback`       | Employee        | Submit feedback      |
| GET    | `/feedback`       | Any             | List all feedback    |
| PUT    | `/feedback/{id}`  | Manager / Admin | Mark as reviewed     |
| DELETE | `/feedback/{id}`  | Admin           | Delete feedback      |

### Client Registrations
| Method | Endpoint                         | Auth            | Description              |
|--------|----------------------------------|-----------------|--------------------------|
| POST   | `/client-registrations`          | Manager / Admin | Create registration      |
| GET    | `/client-registrations`          | Any             | List registrations       |
| PUT    | `/client-registrations/{id}`     | Admin           | Approve / Update status  |
| DELETE | `/client-registrations/{id}`     | Admin           | Delete registration      |

### Onboarding
| Method | Endpoint            | Auth            | Description           |
|--------|---------------------|-----------------|-----------------------|
| POST   | `/onboarding`       | Manager / Admin | Create record         |
| GET    | `/onboarding`       | Any             | List all records      |
| PUT    | `/onboarding/{id}`  | Admin           | Update status         |
| DELETE | `/onboarding/{id}`  | Admin           | Delete record         |

### Analytics
| Method | Endpoint           | Auth  | Description                  |
|--------|--------------------|-------|------------------------------|
| GET    | `/analytics`       | Admin | Dashboard statistics         |
| GET    | `/activity-logs`   | Admin / Manager | Activity audit trail |

---

## Swagger / API Documentation

Once the backend is running:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

**To test protected endpoints in Swagger:**
1. Call `POST /auth/login` with your credentials
2. Copy the `access_token` from the response
3. Click **Authorize** (top right) and enter: `Bearer <your_token>`
4. All protected endpoints are now accessible

---

## Demo Accounts

> ⚠️ For development/testing only. Remove the seed function in `main.py` before production.

| Role     | Email                       | Password      |
|----------|-----------------------------|---------------|
| Employee | employee@formflow.com       | employee123   |
| Manager  | manager@formflow.com        | manager123    |
| Admin    | admin@formflow.com          | admin123      |

**Note:** Demo accounts are created automatically on first server startup.
Manager and Admin accounts cannot be created through the public `/register` endpoint — only through the Admin's User Management panel or the seeding function.

---

## MongoDB Collections

| Collection             | Purpose                               |
|------------------------|---------------------------------------|
| `users`                | All user accounts (employees, managers, admins) |
| `leave_requests`       | Employee leave applications           |
| `feedback_forms`       | Employee feedback submissions         |
| `client_registrations` | Manager-created client records        |
| `onboarding_forms`     | Manager-created onboarding records    |
| `activity_logs`        | Auto-generated audit trail            |

---

## Code Architecture — Interview Points

| Concept              | Implementation                                           |
|----------------------|----------------------------------------------------------|
| Three-Tier           | React UI → FastAPI Controllers → MongoDB                 |
| MVC                  | Models (Pydantic + models/), Views (routes/), Controllers|
| JWT Auth             | `jwt_handler.py` creates tokens, `auth_middleware.py` validates |
| Role-Based Access    | `require_role("admin")` FastAPI dependencies             |
| CRUD Operations      | Full Create/Read/Update/Delete for all 4 form types      |
| Activity Logging     | `activity_service.py` auto-logs every workflow action    |
| Separation of Concern| Routes → thin; Controllers → business logic; Services → shared|

---

## Screenshots

| Page                 | Description                              |
|----------------------|------------------------------------------|
| Login Page           | Clean login — no demo credentials shown  |
| Employee Dashboard   | Stats cards + recent leave requests      |
| Manager Dashboard    | Pending approvals + team activity        |
| Admin Dashboard      | Analytics charts + activity timeline     |
| Leave Approval       | Approve/Reject with remarks modal        |
| User Management      | Create any-role users + delete           |
| Workflow Monitor     | Tab view of all form types               |
| Activity Logs        | Full searchable audit trail              |
| Swagger UI           | Interactive API docs at /docs            |

---

*FormFlow – Built as a software trainee enterprise assessment project.*
