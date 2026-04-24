// import { useState } from "react";
// import API from "../api/api";
// import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// export default function SummaryDropdown() {
//   const [rows, setRows] = useState([]);
//   const [selectedType, setSelectedType] = useState("");
//   const [loading, setLoading] = useState(false);

//   const fetchSummary = async (type) => {
//     if (!type) {
//       setRows([]);
//       return;
//     }
//     setSelectedType(type);
//     setLoading(true);
//     try {
//       const res = await API.get(`/analytics/${type}`);
//       setRows(res.data);
//     } catch (err) {
//       console.error("Summary Error:", err);
//       setRows([]);
//     }
//     setLoading(false);
//   };

//   // Get the key for the name field based on summary type
//   const getNameKey = () => {
//     const nameKeys = {
//       "product-summary": "product_name",
//       "region-summary": "region",
//       "monthly-summary": "month",
//       "department-summary": "department",
//       "category-summary": "category_name"
//     };
//     return nameKeys[selectedType] || "name";
//   };

//   // Get the value key (usually sales or total)
//   const getValueKey = () => {
//     return "sales" || "total";
//   };

//   const formatLabel = (type) => {
//     const labels = {
//       "product-summary": "Product",
//       "region-summary": "Region",
//       "monthly-summary": "Month",
//       "department-summary": "Department",
//       "category-summary": "Category"
//     };
//     return labels[type] || "Name";
//   };

//   // Compute insights for department/category
//   let insights = null;
//   if ((selectedType === "department-summary" || selectedType === "category-summary") && rows.length > 0) {
//     const valueKey = getValueKey();
//     const nameKey = getNameKey();
//     // Top profit
//     const topProfit = [...rows].filter(r => (r[valueKey] ?? 0) >= 0).sort((a, b) => b[valueKey] - a[valueKey])[0];
//     // Top loss
//     const topLoss = [...rows].filter(r => (r[valueKey] ?? 0) < 0).sort((a, b) => a[valueKey] - b[valueKey])[0];
//     const total = rows.reduce((sum, r) => sum + (r[valueKey] || 0), 0);
//     insights = (
//       <div className="summary-insights">
//         <div className="summary-insight-card">
//           <div className="summary-insight-label">Top {formatLabel(selectedType)}</div>
//           <div className="summary-insight-value">{topProfit?.[nameKey] || "-"}</div>
//           <div className="summary-insight-desc">Highest sales: <b>${topProfit?.[valueKey]?.toLocaleString() || 0}</b></div>
//         </div>
//         <div className="summary-insight-card">
//           <div className="summary-insight-label">Top Loss {formatLabel(selectedType)}</div>
//           <div className="summary-insight-value" style={{color:'#ef4444'}}>{topLoss?.[nameKey] || "-"}</div>
//           <div className="summary-insight-desc">Biggest loss: <b style={{color:'#ef4444'}}>${topLoss?.[valueKey]?.toLocaleString() || 0}</b></div>
//         </div>
//         <div className="summary-insight-card">
//           <div className="summary-insight-label">Total Sales</div>
//           <div className="summary-insight-value">${total.toLocaleString()}</div>
//         </div>
//       </div>
//     );
//   }

//   // Category-wise loss table for category-summary
//   let lossTable = null;
//   if (selectedType === "category-summary" && rows.length > 0) {
//     const lossRows = rows.filter(r => (r.loss ?? 0) < 0);
//     if (lossRows.length > 0) {
//       lossTable = (
//         <div className="category-loss-table" style={{marginTop:16}}>
//           <div style={{fontWeight:600, marginBottom:8}}>Category-wise Loss</div>
//           <table style={{width:'100%', borderCollapse:'collapse'}}>
//             <thead>
//               <tr style={{background:'#f3e8ff'}}>
//                 <th style={{textAlign:'left',padding:'6px 12px'}}>Category</th>
//                 <th style={{textAlign:'left',padding:'6px 12px'}}>Loss</th>
//               </tr>
//             </thead>
//             <tbody>
//               {lossRows.map((r, i) => (
//                 <tr key={i}>
//                   <td style={{padding:'6px 12px'}}>{r.category || r.category_name || '-'}</td>
//                   <td style={{padding:'6px 12px', color:'#ef4444', fontWeight:600}}>${Math.abs(r.loss).toLocaleString()}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       );
//     }
//   }

//   return (
//     <div className="summary-container">
//       <h3 className="chart-title">Data Summary</h3>
//       <select 
//         className="summary-select" 
//         onChange={(e) => fetchSummary(e.target.value)}
//         value={selectedType}
//       >
//         <option value="">Select Summary Type</option>
//         <option value="product-summary">Product Summary</option>
//         <option value="region-summary">Region Summary</option>
//         <option value="monthly-summary">Monthly Summary</option>
//         <option value="department-summary">Department Summary</option>
//         <option value="category-summary">Category Summary</option>
//       </select>


//       {insights}
//       {lossTable}

//       {loading && <div className="summary-loading">Loading data...</div>}

//       {!loading && rows.length > 0 && (
//         <div className="summary-chart">
//           <div style={{ width: "100%", height: 300 }}>
//             <ResponsiveContainer>
//               <BarChart data={rows} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
//                 <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
//                 <XAxis 
//                   dataKey={getNameKey()} 
//                   stroke="#6b7280" 
//                   fontSize={11}
//                   tickLine={false}
//                   angle={-45}
//                   textAnchor="end"
//                   height={80}
//                 />
//                 <YAxis 
//                   stroke="#6b7280" 
//                   fontSize={12}
//                   tickLine={false}
//                   tickFormatter={(value) => `$${(value/1000).toFixed(0)}K`}
//                 />
//                 <Tooltip 
//                   contentStyle={{ 
//                     backgroundColor: "#fff", 
//                     border: "1px solid #e5e7eb",
//                     borderRadius: "8px",
//                     boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
//                   }}
//                   formatter={(value) => [`$${value.toLocaleString()}`, "Sales"]}
//                 />
//                 <Bar 
//                   dataKey={getValueKey()} 
//                   fill="#8b5cf6" 
//                   radius={[4, 4, 0, 0]} 
//                 />
//               </BarChart>
//             </ResponsiveContainer>
//           </div>
//         </div>
//       )}

//       {!loading && rows.length === 0 && selectedType && (
//         <div className="summary-empty">No data available for this summary</div>
//       )}
//     </div>
//   );
// }
import { useState } from "react";
import API from "../api/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function SummaryDropdown() {
  const [rows, setRows] = useState([]);
  const [selectedType, setSelectedType] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchSummary = async (type) => {
    if (!type) {
      setRows([]);
      return;
    }
    setSelectedType(type);
    setLoading(true);
    try {
      const res = await API.get(`/analytics/${type}`);
      console.log("Summary API Response:", res.data);
      setRows(res.data);
    } catch (err) {
      console.error("Summary Error:", err);
      setRows([]);
    }
    setLoading(false);
  };

  // Correct name key for each summary type
  const getNameKey = () => {
    const nameKeys = {
      "product-summary": "product_name",
      "region-summary": "region",
      "monthly-summary": "month",
      "department-summary": "department",
      "category-summary": "category"
    };
    return nameKeys[selectedType] || "name";
  };

  // Correct value key — BACKEND RETURNS total_sales
  const getValueKey = () => {
    const valueKeys = {
      "product-summary": "total_sales",
      "region-summary": "total_sales",
      "monthly-summary": "total_sales",
      "department-summary": "total_sales",
      "category-summary": "total_sales"
    };
    return valueKeys[selectedType] || "total_sales";
  };

  const formatLabel = (type) => {
    const labels = {
      "product-summary": "Product",
      "region-summary": "Region",
      "monthly-summary": "Month",
      "department-summary": "Department",
      "category-summary": "Category"
    };
    return labels[type] || "Name";
  };

  // Insights Section (Top Profit, Top Loss, Total)
  let insights = null;
  if (
    (selectedType === "department-summary" ||
      selectedType === "category-summary" ||
      selectedType === "product-summary" ||
      selectedType === "region-summary" ||
      selectedType === "monthly-summary") &&
    rows.length > 0
  ) {
    const valueKey = getValueKey();
    const nameKey = getNameKey();

    const topProfit = [...rows]
      .filter((r) => (r[valueKey] ?? 0) >= 0)
      .sort((a, b) => b[valueKey] - a[valueKey])[0];

    const topLoss = [...rows]
      .filter((r) => (r[valueKey] ?? 0) < 0)
      .sort((a, b) => a[valueKey] - b[valueKey])[0];

    const total = rows.reduce((sum, r) => sum + (r[valueKey] || 0), 0);

    insights = (
      <div className="summary-insights">
        <div className="summary-insight-card">
          <div className="summary-insight-label">Top {formatLabel(selectedType)}</div>
          <div className="summary-insight-value">{topProfit?.[nameKey] || "-"}</div>
          <div className="summary-insight-desc">
            Highest sales: <b>${topProfit?.[valueKey]?.toLocaleString() || 0}</b>
          </div>
        </div>

        <div className="summary-insight-card">
          <div className="summary-insight-label">Top Loss {formatLabel(selectedType)}</div>
          <div className="summary-insight-value" style={{ color: "#ef4444" }}>
            {topLoss?.[nameKey] || "-"}
          </div>
          <div className="summary-insight-desc">
            Biggest loss:{" "}
            <b style={{ color: "#ef4444" }}>
              ${Math.abs(topLoss?.[valueKey] || 0).toLocaleString()}
            </b>
          </div>
        </div>

        <div className="summary-insight-card">
          <div className="summary-insight-label">Total Sales</div>
          <div className="summary-insight-value">${total.toLocaleString()}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="summary-container">
      <h3 className="chart-title">Data Summary</h3>

      <select
        className="summary-select"
        onChange={(e) => fetchSummary(e.target.value)}
        value={selectedType}
      >
        <option value="">Select Summary Type</option>
        <option value="product-summary">Product Summary</option>
        <option value="region-summary">Region Summary</option>
        <option value="monthly-summary">Monthly Summary</option>
        <option value="department-summary">Department Summary</option>
        <option value="category-summary">Category Summary</option>
      </select>

      {insights}

      {loading && <div className="summary-loading">Loading data...</div>}

      {!loading && rows.length > 0 && (
        <div className="summary-chart">
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart
                data={rows}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey={getNameKey()}
                  stroke="#6b7280"
                  fontSize={11}
                  tickLine={false}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  stroke="#6b7280"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                  formatter={(value) => [`$${value.toLocaleString()}`, "Sales"]}
                />
                <Bar
                  dataKey={getValueKey()}
                  fill="#8b5cf6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {!loading && rows.length === 0 && selectedType && (
        <div className="summary-empty">No data available for this summary</div>
      )}
    </div>
  );
}
