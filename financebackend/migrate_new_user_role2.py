"""
Migration script to add role column to new_user table.
Run this once to update the database schema.
"""
from app.db import engine
from sqlalchemy import text

def migrate():
    print("Connecting to database...")
    with engine.connect() as db:
        # Add role column if not exists
        result = db.execute(text("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'new_user' AND column_name = 'role'
        """))
        if not result.fetchone():
            print("Adding role column to new_user table...")
            db.execute(text("""
                ALTER TABLE auth.new_user 
                ADD COLUMN role VARCHAR(32) DEFAULT 'viewer'
            """))
            db.commit()
            print("✅ role column added successfully!")
        else:
            print("role column already exists.")

if __name__ == "__main__":
    migrate()