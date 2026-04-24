from app.ai_client import ai_text
import re
 
def nlp_to_sql(question: str):
    prompt = f"""
    Convert the user's question into a correct PostgreSQL SQL query.
 
    STRICT RULES:
    - Use ONLY these tables and columns:
 
    TABLE: analytics.facts_actuals
        date_id, product_id, region, quantity, sales, cost, profit
 
    TABLE: analytics.fact_plan
        date_id, product_id, planned_sales, planned_cost
 
    TABLE: analytics.variance_summary
        date_id, product_id, actual_sales, planned_sales, sales_variance, variance_percent
 
    TABLE: master.product
        product_id, product_name, category, department, brand
 
    VERY IMPORTANT:
    - NEVER invent columns such as: amount, table_name, revenue, etc.
    - NEVER reference tables that don't exist.
    - NEVER use markdown fences (no ```sql).
    - Return ONLY executable SQL.
    - Do NOT add explanation.
 
    USER QUESTION:
    {question}
    """
 
    sql = ai_text(prompt).strip()
 
    # Remove markdown if AI still includes it
    sql = re.sub(r"```sql", "", sql, flags=re.IGNORECASE)
    sql = sql.replace("```", "").strip()
 
    return sql