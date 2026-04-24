from fastapi import APIRouter, UploadFile, File
from sqlalchemy import text
import uuid, os
 
from app.db import SessionLocal
from app.excel_loader import load_excel_to_staging
from app.facts import load_fact_actuals, load_fact_plan
from app.cleaning import clean_actuals, clean_plan, clean_products
 
router = APIRouter()
UPLOAD_DIR = "uploads"
 
@router.post("/upload/excel")
def upload_excel(file: UploadFile = File(...)):
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    upload_id = str(uuid.uuid4())
 
    db = SessionLocal()
 
    try:
        with open(file_path, "wb") as f:
            f.write(file.file.read())
 
        db.execute(text("""
            INSERT INTO app.file_uploads (upload_id, file_name, status)
            VALUES (:upload_id, :file_name, 'UPLOADED')
        """), {"upload_id": upload_id, "file_name": file.filename})
        db.commit()
 
        # Load Excel to staging tables
        load_excel_to_staging(db, file_path, upload_id)
 
        # Clean and load product master
        clean_products(db, upload_id)
 
        # Clean actuals and load to analytics
        clean_actuals(db, upload_id)
        load_fact_actuals(db, upload_id)
 
        # Clean plan and load to analytics
        clean_plan(db, upload_id)
        load_fact_plan(db, upload_id)
 
        db.execute(text("""
            UPDATE app.file_uploads
            SET status = 'PROCESSED'
            WHERE upload_id = :upload_id
        """), {"upload_id": upload_id})
        db.commit()
 
        return {"message": "Excel loaded and processed successfully", "upload_id": upload_id}
 
    except Exception as e:
        db.rollback()
        db.execute(text("""
            UPDATE app.file_uploads
            SET status = 'FAILED', remarks = :err
            WHERE upload_id = :upload_id
        """), {"upload_id": upload_id, "err": str(e)})
        db.commit()
        raise e
 
    finally:
        db.close()