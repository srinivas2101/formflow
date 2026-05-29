# utils/helpers.py
# Shared utility functions

from bson import ObjectId
from datetime import datetime


def serialize_doc(doc: dict) -> dict:
    """Convert MongoDB ObjectId fields to strings for JSON serialization."""
    if doc is None:
        return {}
    doc["id"] = str(doc.pop("_id")) if "_id" in doc else doc.get("id", "")
    return doc


def serialize_list(docs: list) -> list:
    """Serialize a list of MongoDB documents."""
    return [serialize_doc(doc) for doc in docs]


def now_iso() -> str:
    """Return current UTC time as ISO string."""
    return datetime.utcnow().isoformat()


def is_valid_object_id(oid: str) -> bool:
    """Check if a string is a valid MongoDB ObjectId."""
    try:
        ObjectId(oid)
        return True
    except Exception:
        return False
