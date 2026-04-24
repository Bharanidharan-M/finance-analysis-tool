"""
Seed script to create default users in the database.
"""
import uuid
from app.db import engine
from app.auth.auth_service import hash_password
from sqlalchemy import text

def seed_users():
    users = [
        {
            "username": "admin",
            "email": "admin@finance.com",
            "password": "Admin@23",
            "role": "admin"
        },
        {
            "username": "analyst",
            "email": "analyst@finance.com",
            "password": "Admin@23",
            "role": "analyst"
        },
        {
            "username": "manager",
            "email": "manager@finance.com",
            "password": "Admin@23",
            "role": "manager"
        }
    ]

    print("Connecting to database...")
    with engine.connect() as db:
        print("Connected!")
        # Check if table exists
        result = db.execute(text("SELECT to_regclass('auth.accessible_user');"))
        print("Table exists:", result.fetchone())
        for user in users:
            # Check if user already exists
            existing = db.execute(text("""
                SELECT user_id FROM auth.accessible_user WHERE username = :uname
            """), {"uname": user["username"]}).fetchone()

            hashed = hash_password(user["password"])
            if existing:
                print(f"User {user['username']} already exists, updating password and info...")
                db.execute(text("""
                    UPDATE auth.accessible_user
                    SET password_hash = :pwd, email = :email, role = :role, is_active = TRUE
                    WHERE username = :uname
                """), {
                    "pwd": hashed,
                    "email": user["email"],
                    "role": user["role"],
                    "uname": user["username"]
                })
                print(f"Updated user: {user['username']} ({user['email']})")
                continue

            user_id = str(uuid.uuid4())
            db.execute(text("""
                INSERT INTO auth.accessible_user (user_id, username, email, password_hash, role, is_active)
                VALUES (:uid, :uname, :email, :pwd, :role, TRUE)
            """), {
                "uid": user_id,
                "uname": user["username"],
                "email": user["email"],
                "pwd": hashed,
                "role": user["role"]
            })
            print(f"Created user: {user['username']} ({user['email']})")

        db.commit()
        print("\n✅ Default users seeded successfully!")
        print("Default credentials:")
        print("  Admin: admin@finance.com / Admin@23")
        print("  Analyst: analyst@finance.com / Admin@23")
        print("  Manager: manager@finance.com / Admin@23")

if __name__ == "__main__":
    seed_users()