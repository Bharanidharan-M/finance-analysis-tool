import { useState } from "react";
import API from "../api/api";
import BottomNav from "../components/BottomNav";

export default function AskAi() {
  const [q, setQ] = useState("");
  const [chat, setChat] = useState([]); // [{role: 'user'|'ai', text: string}]
  const [loading, setLoading] = useState(false);

  // Helper function to format AI response
  const formatResponse = (result) => {
    // If it's a string, return as is
    if (typeof result === 'string') {
      return result;
    }
    
    // If it's an array with a single object containing a sum/value, format it nicely
    if (Array.isArray(result) && result.length === 1) {
      const item = result[0];
      const keys = Object.keys(item);
      
      if (keys.length === 1) {
        const key = keys[0];
        const value = item[key];
        
        // Check if it's a numeric value (likely a sum/count/avg)
        if (typeof value === 'number') {
          // Format with commas for readability
          const formattedValue = value.toLocaleString('en-IN');
          
          // Map common keys to readable labels
          const labelMap = {
            'sum': 'Total',
            'count': 'Count',
            'avg': 'Average',
            'max': 'Maximum',
            'min': 'Minimum',
            'profit': 'Profit',
            'revenue': 'Revenue',
            'sales': 'Sales',
            'cost': 'Cost',
            'expense': 'Expense'
          };
          
          const label = labelMap[key.toLowerCase()] || key;
          return `${label}: ${formattedValue} rupees`;
        }
        return `${key}: ${value}`;
      }
    }
    
    // Default: stringify with nice formatting
    return JSON.stringify(result, null, 2);
  };

  const ask = async () => {
    if (!q.trim()) return;
    setChat([...chat, { role: "user", text: q }]);
    setLoading(true);
    setQ("");
    try {
      const res = await API.get(`/ask?q=${encodeURIComponent(q)}`);
      const formattedText = formatResponse(res.data.result);
      setChat((prev) => [...prev, { role: "ai", text: formattedText }]);
    } catch (e) {
      setChat((prev) => [...prev, { role: "ai", text: "Sorry, I couldn't process that." }]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask();
    }
  };

  return (
    <>
      <div className="header">Ask AI</div>

      <div className="chat-container">
        <div className="chat-history">
          {chat.length === 0 && (
            <div className="chat-placeholder">Start a conversation with AI...</div>
          )}
          {chat.map((msg, i) => (
            <div key={i} className={`chat-bubble ${msg.role === "user" ? "user-bubble" : "ai-bubble"}`}>
              {msg.text}
            </div>
          ))}
          {loading && <div className="chat-bubble ai-bubble">AI is typing...</div>}
        </div>
        <div className="chat-input-area">
          <textarea
            className="chat-input"
            rows={1}
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your question and press Enter..."
            disabled={loading}
          />
          <button className="chat-send-btn" onClick={ask} disabled={loading || !q.trim()}>
            Send
          </button>
        </div>
      </div>

      {/* Bottom navigation: Only show Dashboard and AI Insights */}
      <div style={{ height: 80 }} /> {/* Spacer for fixed nav */}
      <BottomNav showDashboard={true} showAiInsights={true} />
    </>
  );
}