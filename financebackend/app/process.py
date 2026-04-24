from fastapi import APIRouter
from app.db import SessionLocal
from app.cleaning import clean_actuals, clean_plan, clean_products
from app.facts import load_fact_actuals, load_fact_plan, load_variance_summary

router = APIRouter()

@router.post("/process/data")
def process_data(upload_id: str):
    db = SessionLocal()
    try:
        # 1. Clean raw → clean tables
        clean_actuals(db, upload_id)
        clean_plan(db, upload_id)
        clean_products(db, upload_id)

        # 2. Clean → Fact tables
        load_fact_actuals(db, upload_id)
        load_fact_plan(db, upload_id)
        load_variance_summary(db, upload_id)

        return {"message": "Data processed fully", "upload_id": upload_id}

    finally:
        db.close()