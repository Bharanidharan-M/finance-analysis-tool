
from app.db import engine
from sqlalchemy import text

def migrate():
    print("Connecting to database...")
    with engine.connect() as db:
        # Check if email column exists
        result = db.execute(text("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'new_user' AND column_name = 'email'
        """))
        
        if not result.fetchone():
            print("Adding email column to new_user table...")
            db.execute(text("""
                ALTER TABLE auth.new_user 
                ADD COLUMN email VARCHAR(255)
            """))
            db.commit()
            print("✅ Email column added successfully!")
        else:
            print("Email column already exists.")

        # Also add created_at if it doesn't exist
        result = db.execute(text("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'new_user' AND column_name = 'created_at'
        """))
        
        if not result.fetchone():
            print("Adding created_at column to new_user table...")
            db.execute(text("""
                ALTER TABLE auth.new_user 
                ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            """))
            db.commit()
            print("✅ created_at column added successfully!")
        else:
            print("created_at column already exists.")

if __name__ == "__main__":
    migrate()