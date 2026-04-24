from sqlalchemy import text

# ================================================================
# LOAD FACT ACTUALS  → uses fact_actuals.date_id
# ================================================================
def load_fact_actuals(db, upload_id):
    db.execute(text("""
        INSERT INTO analytics.facts_actuals
        (upload_id, date_id, product_id, region, quantity, sales, cost, profit)
        SELECT
            ac.upload_id,
            ac.date,                 -- from cleaned table
            p.product_id,
            ac.region,
            ac.quantity,
            ac.sales,
            ac.cost,
            ac.sales - ac.cost
        FROM analytics.actuals_clean ac
        JOIN master.product p
          ON ac.product_name = p.product_name
        WHERE ac.upload_id = :upload_id
    """), {"upload_id": upload_id})

    db.commit()


# ================================================================
# LOAD FACT PLAN  → must match same schema (date_id)
# ================================================================
def load_fact_plan(db, upload_id):
    db.execute(text("""
        INSERT INTO analytics.fact_plan
        (upload_id, date_id, product_id, planned_sales, planned_cost)
        SELECT
            pc.upload_id,
            pc.date,                 -- from cleaned table
            p.product_id,
            pc.planned_sales,
            pc.planned_cost
        FROM analytics.plan_clean pc
        JOIN master.product p
          ON pc.product_name = p.product_name
        WHERE pc.upload_id = :upload_id
    """), {"upload_id": upload_id})

    db.commit()


# ================================================================
# LOAD VARIANCE SUMMARY → joins fact_actuals.date_id & fact_plan.date_id
# ================================================================
def load_variance_summary(db, upload_id):
    db.execute(text("""
        INSERT INTO analytics.variance_summary
        (upload_id, date_id, product_id, actual_sales, planned_sales, sales_variance, variance_percent)
        SELECT
            f.upload_id,
            f.date_id,
            f.product_id,
            SUM(f.sales) AS actual_sales,
            SUM(p.planned_sales) AS planned_sales,
            SUM(f.sales) - SUM(p.planned_sales) AS sales_variance,
            CASE 
                WHEN SUM(p.planned_sales) = 0 THEN NULL
                ELSE ((SUM(f.sales) - SUM(p.planned_sales)) / SUM(p.planned_sales)) * 100
            END AS variance_percent
        FROM analytics.facts_actuals f
        JOIN analytics.fact_plan p
          ON f.product_id = p.product_id
         AND DATE_TRUNC('month', f.date_id) = DATE_TRUNC('month', p.date_id)
        WHERE f.upload_id = :upload_id
        GROUP BY
            f.upload_id,
            f.date_id,
            f.product_id
        ORDER BY
            f.date_id, f.product_id
    """), {"upload_id": upload_id})

    db.commit()