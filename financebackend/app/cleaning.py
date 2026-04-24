from sqlalchemy import text


def clean_actuals(db, upload_id):
    db.execute(text("""
        INSERT INTO analytics.actuals_clean
        (upload_id, date, product_name, quantity, sales, cost, region)
        SELECT
            upload_id,
            TO_DATE(invoice_date, 'YYYY-MM-DD'),      -- FIXED DATE FORMAT
            UPPER(TRIM(product_name)),
            quantity::NUMERIC,
            net_amount::NUMERIC,
            cost_amount::NUMERIC,
            UPPER(TRIM(region))
        FROM staging.actuals_raw
        WHERE upload_id = :upload_id
    """), {"upload_id": upload_id})
    db.commit()


# --------------------------
# CLEAN PLAN
# --------------------------
def clean_plan(db, upload_id):
    db.execute(text("""
        INSERT INTO analytics.plan_clean
        (upload_id, date, product_name, planned_sales, planned_cost, department, version)
        SELECT
            upload_id,
            TO_DATE(plan_month, 'YYYY-MM-DD'),        -- FIXED DATE FORMAT
            UPPER(TRIM(product_name)),
            planned_sales::NUMERIC,
            planned_cost::NUMERIC,
            UPPER(TRIM(department)),
            UPPER(TRIM(version))
        FROM staging.plan_raw
        WHERE upload_id = :upload_id
    """), {"upload_id": upload_id})
    db.commit()


# --------------------------
# CLEAN PRODUCT MASTER - Load into master.product table
# --------------------------
def clean_products(db, upload_id):
    db.execute(text("""
        INSERT INTO master.product
        (product_code, product_name, category, department, brand, active_flag)
        SELECT
            TRIM(product_code),
            UPPER(TRIM(product_name)),
            UPPER(TRIM(category)),
            UPPER(TRIM(department)),
            UPPER(TRIM(brand)),
            CASE 
                WHEN active_flag ILIKE 'Y' THEN TRUE
                ELSE FALSE
            END
        FROM staging.product_master_raw
        WHERE upload_id = :upload_id
        ON CONFLICT (product_code) DO UPDATE SET
            product_name = EXCLUDED.product_name,
            category = EXCLUDED.category,
            department = EXCLUDED.department,
            brand = EXCLUDED.brand,
            active_flag = EXCLUDED.active_flag
    """), {"upload_id": upload_id})
    db.commit()