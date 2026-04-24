from sqlalchemy import text
from app.db import SessionLocal
from app.ai_client import ai_text

def generate_ai_insights():
    db = SessionLocal()

    rows = db.execute(text("""
        SELECT 
            p.product_name,
            v.actual_sales,
            v.planned_sales,
            v.sales_variance
        FROM analytics.variance_summary v
        JOIN master.product p ON p.product_id = v.product_id
        ORDER BY ABS(v.sales_variance) DESC
        LIMIT 5
    """)).fetchall()

    if not rows:
        return {"insights": "No variance data available."}

    variance_text = "\n".join([
        f"{r.product_name}: actual={r.actual_sales}, planned={r.planned_sales}, variance={r.sales_variance}"
        for r in rows
    ])

    prompt = f"""
    You are a financial analyst. Explain these variances clearly:

    {variance_text}

    Provide:
    - variance reasons
    - risks
    - opportunities
    - recommendations
    """

    return {"insights": ai_text(prompt)}