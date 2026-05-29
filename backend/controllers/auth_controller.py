# controllers/auth_controller.py
# Business Logic Layer — Authentication operations

from fastapi import HTTPException, status
from passlib.context import CryptContext
from bson import ObjectId

from database.mongo import users_collection
from schemas.schemas import LoginRequest, UserCreate
from utils.jwt_handler import create_access_token
from utils.helpers import serialize_doc, now_iso

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(plain: str) -> str:
    return pwd_context.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


# ── Login ─────────────────────────────────────────────────────────────────────
def login_user(data: LoginRequest) -> dict:
    user = users_collection.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    token = create_access_token({
        "sub":  str(user["_id"]),
        "role": user["role"],
        "name": user["name"],
        "email": user["email"],
    })

    return {
        "access_token": token,
        "token_type":   "bearer",
        "role":         user["role"],
        "name":         user["name"],
        "user_id":      str(user["_id"]),
        "email":        user["email"],
        "department":   user.get("department", ""),
        "employee_id":  user.get("employee_id", ""),
    }


# ── Register ──────────────────────────────────────────────────────────────────
def register_user(data: UserCreate) -> dict:
    if users_collection.find_one({"email": data.email}):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    user_doc = {
        "name":        data.name,
        "email":       data.email,
        "password":    hash_password(data.password),
        "role":        data.role,
        "employee_id": data.employee_id or "",
        "department":  data.department or "",
        "created_at":  now_iso(),
    }

    result = users_collection.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id
    doc = serialize_doc(user_doc)
    doc.pop("password", None)
    return doc


# ── Get All Users (Admin) ─────────────────────────────────────────────────────
def get_all_users() -> list:
    users = list(users_collection.find({}, {"password": 0}))
    return [serialize_doc(u) for u in users]


# ── Delete User (Admin) ───────────────────────────────────────────────────────
def delete_user(user_id: str) -> dict:
    result = users_collection.delete_one({"_id": ObjectId(user_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted successfully"}
