from fastapi import APIRouter
from sqlalchemy import text
from app.db import SessionLocal
from app.nlp_engine import nlp_to_sql
 
router = APIRouter()
 
def format_result_as_text(rows):
    """Convert database result to human-readable text format."""
    if not rows:
        return "No results found."
    
    # If it's a single value result (like SUM, COUNT, etc.)
    if len(rows) == 1:
        row = rows[0]
        if len(row) == 1:
            # Single column, single row - return just the value
            value = list(row.values())[0]
            if value is None:
                return "No data available."
            return str(value)
        else:
            # Single row, multiple columns - format as readable text
            parts = []
            for key, value in row.items():
                if value is not None:
                    # Format key as readable label
                    label = key.replace('_', ' ').title()
                    parts.append(f"{label}: {value}")
            return ", ".join(parts)
    
    # Multiple rows - format as a list
    result_lines = []
    for i, row in enumerate(rows, 1):
        parts = []
        for key, value in row.items():
            if value is not None:
                label = key.replace('_', ' ').title()
                parts.append(f"{label}: {value}")
        result_lines.append(f"{i}. {' | '.join(parts)}")
    
    return "\n".join(result_lines)
 
@router.get("/ask")
def ask(q: str):
    db = SessionLocal()
    sql = nlp_to_sql(q)
 
    try:
        rows = db.execute(text(sql)).mappings().fetchall()
        text_result = format_result_as_text(rows)
 
        return {
            "question": q,
            "sql": sql,
            "result": text_result
        }
 
    except Exception as e:
        return {
            "question": q,
            "sql": sql,
            "error": str(e)
        }
 
    finally:
        db.close()