# database/mongo.py
# Data Access Layer — MongoDB connection and collection references

from pymongo import MongoClient
from pymongo.collection import Collection
import os
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI    = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DATABASE_NAME  = os.getenv("DATABASE_NAME", "formflow_db")

# Single MongoClient instance (connection pooling)
client = MongoClient(MONGODB_URI)
db     = client[DATABASE_NAME]

# ── Collections ──────────────────────────────────────────────────────────────
users_collection:          Collection = db["users"]
employees_collection:      Collection = db["employees"]
leave_requests_collection: Collection = db["leave_requests"]
feedback_collection:       Collection = db["feedback_forms"]
client_reg_collection:     Collection = db["client_registrations"]
onboarding_collection:     Collection = db["onboarding_forms"]
activity_logs_collection:  Collection = db["activity_logs"]

# ── Indexes ───────────────────────────────────────────────────────────────────
def create_indexes():
    """Create MongoDB indexes for performance."""
    users_collection.create_index("email", unique=True)
    employees_collection.create_index("employee_id", unique=True)
    leave_requests_collection.create_index([("employee_id", 1), ("status", 1)])
    activity_logs_collection.create_index("created_at")

create_indexes()
