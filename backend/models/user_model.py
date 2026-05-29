# models/user_model.py
# User document structure for MongoDB
# Part of the Data Access Layer (Three-Tier Architecture)

"""
User document stored in the 'users' MongoDB collection.

Fields:
    name        (str)  : Full name of the user
    email       (str)  : Unique email address used for login
    password    (str)  : bcrypt-hashed password
    role        (str)  : "employee" | "manager" | "admin"
    employee_id (str)  : Optional employee identifier
    department  (str)  : Department the user belongs to
    created_at  (str)  : ISO timestamp of account creation
"""

USER_SCHEMA = {
    "name":        str,
    "email":       str,   # unique index
    "password":    str,   # bcrypt hash
    "role":        str,   # employee | manager | admin
    "employee_id": str,
    "department":  str,
    "created_at":  str,
}
