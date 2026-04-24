import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# Define start and end dates
start_date = datetime(2020, 1, 1)
end_date = datetime(2026, 12, 31)

# Categories
categories = ['Product A', 'Product B', 'Product C', 'Product D', 'Product E']

# Generate date range
dates = pd.date_range(start=start_date, end=end_date, freq='D')

# Initialize list for data
data = []

# Base values and trends
base_revenue = {'Product A': 10000, 'Product B': 15000, 'Product C': 8000, 'Product D': 12000, 'Product E': 9000}
trend = 0.001  # slight upward trend
seasonality = 0.1  # seasonal variation

np.random.seed(42)  # for reproducibility

for date in dates:
    day_of_year = date.timetuple().tm_yday
    for category in categories:
        # Revenue with trend and seasonality
        revenue = base_revenue[category] * (1 + trend * (date - start_date).days / 365) * (1 + seasonality * np.sin(2 * np.pi * day_of_year / 365)) + np.random.normal(0, 1000)
        # Expenses as a percentage of revenue
        expenses = revenue * (0.6 + np.random.normal(0, 0.05))
        # Profit
        profit = revenue - expenses
        
        data.append({
            'Date': date.strftime('%Y-%m-%d'),
            'Category': category,
            'Revenue': round(revenue, 2),
            'Expenses': round(expenses, 2),
            'Profit': round(profit, 2)
        })

# Create DataFrame
df = pd.DataFrame(data)

# Save to XLSX
df.to_excel('large_financial_dataset.xlsx', index=False)

print(f"Dataset generated with {len(df)} rows.")