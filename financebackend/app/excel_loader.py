import pandas as pd
from sqlalchemy import text

SHEET_TABLE_MAP = {
    "Actuals": "staging.actuals_raw",
    "Plan": "staging.plan_raw",
    "Product_Master": "staging.product_master_raw"
}

def load_excel_to_staging(db, file_path, upload_id):
    xls = pd.ExcelFile(file_path)

    # Validate required sheets
    for sheet in SHEET_TABLE_MAP:
        if sheet not in xls.sheet_names:
            raise Exception(f"Missing sheet: {sheet}")

    # Process each sheet
    for sheet, table in SHEET_TABLE_MAP.items():
        df = pd.read_excel(xls, sheet_name=sheet)

        if df.empty:
            raise Exception(f"{sheet} sheet is empty")

        # 1. Normalize column names (IMPORTANT FIX)
        df.columns = (
            df.columns
            .str.strip()              # remove surrounding spaces
            .str.replace(" ", "_")     # replace spaces with underscore
            .str.replace("-", "_")     # replace hyphens
            .str.replace("/", "_")     # replace slashes
            .str.lower()               # lowercase
        )

        # 2. Convert all columns to string
        df = df.astype(str)

        for i, row in df.iterrows():
            columns = list(row.index)

            sql = f"""
                INSERT INTO {table} (
                    upload_id,
                    row_number,
                    {','.join(columns)}
                )
                VALUES (
                    :upload_id,
                    :row_number,
                    {','.join([f":{col}" for col in columns])}
                )
            """

            params = row.to_dict()
            params["upload_id"] = upload_id
            params["row_number"] = i + 1

            db.execute(text(sql), params)

    db.commit()