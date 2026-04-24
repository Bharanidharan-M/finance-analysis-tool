from fastapi import APIRouter
from sqlalchemy import text
from app.db import SessionLocal


router = APIRouter()

@router.get("/analytics/kpi-summary")
def kpi_summary():
    db = SessionLocal()
    result = db.execute(text("""
        SELECT 
            SUM(sales) AS total_sales,
            SUM(cost) AS total_cost,
            SUM(profit) AS total_profit
        FROM analytics.facts_actuals
    """)).fetchone()

    return {
        "total_sales": float(result.total_sales or 0),
        "total_cost": float(result.total_cost or 0),
        "total_profit": float(result.total_profit or 0)
    }

@router.get("/analytics/variance")
def variance_by_product():
    db = SessionLocal()
    rows = db.execute(text("""
        SELECT 
            p.product_name AS product_name,
            v.actual_sales AS actual_sales,
            v.planned_sales AS planned_sales,
            v.sales_variance AS sales_variance,
            v.variance_percent AS variance_percent
        FROM analytics.variance_summary v
        JOIN master.product p
          ON v.product_id = p.product_id
    """)).mappings().fetchall()

    return list(rows)

@router.get("/analytics/trend")
def sales_trend():
    db = SessionLocal()
    rows = db.execute(text("""
        SELECT
            date_id,
            SUM(sales) AS sales
        FROM analytics.facts_actuals
        GROUP BY date_id
        ORDER BY date_id
    """)).mappings().fetchall()

    return list(rows)

@router.get("/analytics/product-summary")
def product_summary():
    db = SessionLocal()
    rows = db.execute(text("""
        SELECT
            p.product_name,
            SUM(f.sales) AS total_sales,
            SUM(f.cost) AS total_cost,
            SUM(f.profit) AS total_profit
        FROM analytics.facts_actuals f
        JOIN master.product p ON f.product_id = p.product_id
        GROUP BY p.product_name
        ORDER BY total_sales DESC
    """)).mappings().fetchall()

    return list(rows)


@router.get("/analytics/region-summary")
def region_summary():
    db = SessionLocal()
    rows = db.execute(text("""
        SELECT
            region,
            SUM(sales) AS total_sales,
            SUM(cost) AS total_cost,
            SUM(profit) AS total_profit
        FROM analytics.facts_actuals
        GROUP BY region
        ORDER BY total_sales DESC
    """)).mappings().fetchall()

    return list(rows)

@router.get("/analytics/category-summary")
def category_summary():
    db = SessionLocal()
    rows = db.execute(text("""
        SELECT
            p.category,
            SUM(f.sales) AS total_sales,
            SUM(f.profit) AS total_profit
        FROM analytics.facts_actuals f
        JOIN master.product p ON f.product_id = p.product_id
        GROUP BY p.category
        ORDER BY total_sales DESC
    """)).mappings().fetchall()

    return list(rows)

@router.get("/analytics/department-summary")
def department_summary():
    db = SessionLocal()
    rows = db.execute(text("""
        SELECT
            p.department,
            SUM(f.sales) AS total_sales,
            SUM(f.profit) AS total_profit
        FROM analytics.facts_actuals f
        JOIN master.product p ON f.product_id = p.product_id
        GROUP BY p.department
        ORDER BY total_sales DESC
    """)).mappings().fetchall()

    return list(rows)

@router.get("/analytics/monthly-summary")
def monthly_summary():
    db = SessionLocal()
    rows = db.execute(text("""
        SELECT
            DATE_TRUNC('month', date_id) AS month,
            SUM(sales) AS total_sales,
            SUM(profit) AS total_profit
        FROM analytics.facts_actuals
        GROUP BY month
        ORDER BY month
    """)).mappings().fetchall()

    return list(rows)