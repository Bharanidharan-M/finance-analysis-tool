## 📊 Finance Analysis Tool with AI Insights

This project is a complete, end‑to‑end full‑stack financial analytics application that allows users to upload Excel data, visualize interactive dashboards, and generate AI‑powered financial insights. Instead of manually analyzing spreadsheets, the system processes financial data automatically and provides meaningful summaries, variance analysis, and natural‑language answers using AI.

***

## 🚀 Features

*   Excel Upload: Upload financial datasets (Actuals, Plan, Product Master)
*   Interactive Dashboards: View KPIs like Sales, Cost, Profit and Variance
*   Data Summary: Analyze data using Product, Region, Monthly, Category, and Department summaries
*   AI Insights: Automatically generates business insights from financial data
*   Ask AI: Allows users to ask questions in natural language and receive answers
*   Variance Analysis: Compare planned vs actual data
*   Authentication: Login and Register functionality

***

## 🧠 Key Capability

Instead of relying only on visual dashboards, this system combines **data analytics + AI reasoning**, enabling users to both **see trends and ask intelligent questions** about financial performance.

***

## 🏗️ Architecture

React Frontend → FastAPI Backend → PostgreSQL Database → AI Engine

***

## 🛠️ Tech Stack

Frontend: React.js, JavaScript, CSS, Recharts, Axios  
Backend: FastAPI (Python), Pandas, SQLAlchemy  
Database: PostgreSQL  
Tools: VS Code, Git, Postman

***

## 📂 Project Structure

Backend:
financebackend/app/
auth/, excel\_loader.py, cleaning.py, facts.py, process.py, analytics\_api.py, ai\_insights.py, nlp\_engine.py, db.py, main.py

Frontend:
src/
components/, pages/, api/, App.jsx

***

## ⚙️ How to Run the Project

### 1. Backend Setup

```bash
cd financebackend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend will run at:  
<http://localhost:8000>

***

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at:  
<http://localhost:5173>

***

## 📊 Application Workflow

1.  User uploads Excel file
2.  Data is loaded into staging tables
3.  Cleaning layer processes data
4.  Fact tables are generated
5.  Summary analytics and dashboards are created
6.  AI generates insights and answers queries

***

## 📁 Excel Input

Required Sheets:

*   Actuals
*   Plan
*   Product\_Master

Key Columns:

*   Invoice Date
*   Product Name
*   Net Amount
*   Cost Amount
*   Region

***

## 📈 Available APIs

/analytics/product-summary  
/analytics/region-summary  
/analytics/monthly-summary  
/analytics/department-summary  
/analytics/category-summary

***

## 🤖 AI Features

*   Generates automatic financial insights
*   Allows natural language queries such as:
    *   “Which product has highest sales?”
    *   “Why did profit decrease?”

***

## ⚠️ Limitations

*   Depends on correctness of Excel data
*   Requires predefined column structure
*   Limited forecasting functionality

***

## 🔮 Future Enhancements

*   Role-based access control
*   Real-time analytics
*   Advanced forecasting models
*   Export reports (PDF/Excel)

***

## 👨‍💻 Author

Bharanidharan M

***

## ✅ Conclusion

This project demonstrates a complete financial analytics system built using modern full‑stack technologies and AI, enabling users to transform raw financial data into actionable insights and better business decisions.

***

