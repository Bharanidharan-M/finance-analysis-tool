from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import text
import uuid
 
from app.db import SessionLocal
from app.auth.auth_schema import RegisterUser
from app.auth.auth_service import hash_password, verify_password, create_access_token
 
router = APIRouter(prefix="/auth", tags=["Authentication"])
 
class LoginRequest(BaseModel):
    username: str
    password: str
 
@router.post("/register")
def register_user(user: RegisterUser):
    db = SessionLocal()
    try:
        # Check if username already exists in new_user or accessible_user
        existing = db.execute(text("""
            SELECT id FROM auth.new_user WHERE username = :uname
            UNION
            SELECT user_id FROM auth.accessible_user WHERE username = :uname
        """), {"uname": user.username}).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="Username already exists")

        # Insert into new_user with status pending
        db.execute(text("""
            INSERT INTO auth.new_user (username, email, password, role, status)
            VALUES (:uname, :email, :pwd, :role, 'pending')
        """), {
            "uname": user.username,
            "email": user.email,
            "pwd": user.password,
            "role": user.role
        })
        db.commit()
        return {"message": "Registration request sent. Await admin approval."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail="Registration failed. Please try again.")
    finally:
        db.close()

# Admin endpoint to approve user
@router.post("/approve_user")
def approve_user(username: str, email: str, role: str):
    db = SessionLocal()
    try:
        # Get pending user
        user = db.execute(text("""
            SELECT * FROM auth.new_user WHERE username = :uname AND status = 'pending'
        """), {"uname": username}).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found or already processed")

        user_id = str(uuid.uuid4())
        hashed = hash_password(user.password)
        db.execute(text("""
            INSERT INTO auth.accessible_user (user_id, username, email, password_hash, role, is_active)
            VALUES (:uid, :uname, :email, :pwd, :role, TRUE)
        """), {
            "uid": user_id,
            "uname": username,
            "email": email,
            "pwd": hashed,
            "role": role
        })

        # Update status in new_user
        db.execute(text("""
            UPDATE auth.new_user SET status = 'approved' WHERE username = :uname
        """), {"uname": username})

        db.commit()
        return {"message": "User approved and activated."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail="Approval failed.")
    finally:
        db.close()

# Admin endpoint to reject user
@router.post("/reject_user")
def reject_user(username: str):
    db = SessionLocal()
    try:
        db.execute(text("""
            UPDATE auth.new_user SET status = 'rejected' WHERE username = :uname
        """), {"uname": username})
        db.commit()
        return {"message": "User registration rejected."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail="Rejection failed.")
    finally:
        db.close()
 
@router.post("/login")
def login(request: LoginRequest):
    db = SessionLocal()
    user = db.execute(text("""
        SELECT user_id, username, email, password_hash, role, is_active
        FROM auth.accessible_user
        WHERE username = :uname
    """), {"uname": request.username}).fetchone()

    db.close()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="User is deactivated")

    if not verify_password(request.password.strip(), user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    # FIX: Convert UUID → string
    token = create_access_token({"sub": str(user.user_id), "role": user.role})

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user.role,
        "username": user.username,
        "email": user.email
    }

@router.get("/check_status")
def check_user_status(username: str):
    """Check the registration status of a user"""
    db = SessionLocal()
    try:
        # Check in new_user table first
        user = db.execute(text("""
            SELECT status FROM auth.new_user WHERE username = :uname
        """), {"uname": username}).fetchone()
        
        if user:
            return {"status": user.status, "username": username}
        
        # If not in new_user, check if approved (in accessible_user)
        approved_user = db.execute(text("""
            SELECT user_id FROM auth.accessible_user WHERE username = :uname
        """), {"uname": username}).fetchone()
        
        if approved_user:
            return {"status": "approved", "username": username}
        
        return {"status": "not_found", "username": username}
    finally:
        db.close()