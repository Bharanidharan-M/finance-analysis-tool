from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from pydantic import BaseModel
from app.db import SessionLocal
from app.auth.auth_dependency import require_role
from app.auth.auth_service import verify_password, create_access_token, hash_password
 
router = APIRouter(prefix="/admin", tags=["Admin"])

class AdminLoginRequest(BaseModel):
    username: str
    password: str

@router.post("/login")
def admin_login(request: AdminLoginRequest):
    db = SessionLocal()
    user = db.execute(text("""
        SELECT user_id, username, password_hash, role
        FROM auth.accessible_user
        WHERE username = :uname AND role = 'admin'
    """), {"uname": request.username}).fetchone()

    db.close()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid admin credentials")

    if not verify_password(request.password.strip(), user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid admin credentials")

    token = create_access_token({"sub": str(user.user_id), "role": user.role})

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user.role,
        "username": user.username
    }

@router.get("/pending_users")
def get_pending_users(admin=Depends(require_role("admin", "analyst", "manager"))):
    db = SessionLocal()
    users = db.execute(text("""
        SELECT id, username, email, role, status, created_at
        FROM auth.new_user
        ORDER BY created_at DESC
    """)).mappings().fetchall()
    db.close()
    return list(users)

@router.get("/all_users")
def get_all_users(admin=Depends(require_role("admin", "analyst", "manager"))):
    db = SessionLocal()
    users = db.execute(text("""
        SELECT user_id, username, email, role, is_active, created_at
        FROM auth.accessible_user
        ORDER BY created_at DESC
    """)).mappings().fetchall()
    db.close()
    return list(users)

@router.post("/approve")
def approve_pending_user(user_id: str, role: str, admin=Depends(require_role("admin", "analyst", "manager"))):
    db = SessionLocal()
    try:
        # Get pending user
        user = db.execute(text("""
            SELECT * FROM auth.new_user WHERE id = :uid AND status = 'pending'
        """), {"uid": user_id}).fetchone()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found or already processed")

        # Generate UUID for new user
        import uuid
        new_user_id = str(uuid.uuid4())
        hashed = hash_password(user.password)
        
        # Insert into accessible_user
        db.execute(text("""
            INSERT INTO auth.accessible_user (user_id, username, email, password_hash, role, is_active)
            VALUES (:uid, :uname, :email, :pwd, :role, TRUE)
        """), {
            "uid": new_user_id,
            "uname": user.username,
            "email": user.email,
            "pwd": hashed,
            "role": role
        })

        # Update status in new_user
        db.execute(text("""
            UPDATE auth.new_user SET status = 'approved' WHERE id = :uid
        """), {"uid": user_id})

        db.commit()
        return {"message": "User approved and activated."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Approval failed: {str(e)}")
    finally:
        db.close()

@router.post("/reject")
def reject_pending_user(user_id: str, admin=Depends(require_role("admin", "analyst", "manager"))):
    db = SessionLocal()
    try:
        db.execute(text("""
            UPDATE auth.new_user SET status = 'rejected' WHERE id = :uid
        """), {"uid": user_id})
        db.commit()
        return {"message": "User registration rejected."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Rejection failed: {str(e)}")
    finally:
        db.close()

@router.get("/users")
def list_users(admin=Depends(require_role("admin", "analyst", "manager"))):
    db = SessionLocal()
    users = db.execute(text("""
        SELECT user_id, username, email, role, is_active, created_at
        FROM auth.accessible_user
        ORDER BY created_at DESC
    """)).mappings().fetchall()
    db.close()
    return list(users)