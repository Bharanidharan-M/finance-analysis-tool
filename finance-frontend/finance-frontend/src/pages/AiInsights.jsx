import { useEffect, useState } from "react";
import API from "../api/api";
import BottomNav from "../components/BottomNav";

export default function AiInsights() {
  const [text, setText] = useState("");

  useEffect(() => {
    API.get("/analytics/ai-insights")
      .then((res) => {
        setText(res.data.insights);
      })
      .catch(() => setText("Error loading AI insights."));
  }, []);

  // Helper to render **bold** text
  function renderBold(line) {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) {
        return <b key={idx}>{part.replace(/\*\*/g, "")}</b>;
      }
      return <span key={idx}>{part}</span>;
    });
  }

  return (
    <>
      <div className="header">AI Insights</div>
      <div className="container">
        <div className="ai-insights-card" style={{padding:'40px 36px 36px 36px', background:'#f8f9ff'}}>
          <div className="ai-insights-heading" style={{fontSize: '24px', fontWeight: 700, color: '#111', marginBottom: 18}}>AI Insights</div>
          <div className="ai-insights-content" style={{fontSize:'17px', lineHeight:1.8, color:'#111'}}>
            {text.split(/\n\n|\r\n\r\n/).map((block, i) => (
              <div key={i} className="ai-insight-block" style={{marginBottom: 22}}>
                {block.split(/\n|\r\n/).map((line, j) => (
                  <div key={j} style={{ fontWeight: line.match(/^\d+\.|^- /) ? 600 : 400, marginBottom: 6 }}>
                    {renderBold(line)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Bottom navigation: Only show Dashboard and Ask AI */}
      <div style={{ height: 80 }} /> {/* Spacer for fixed nav */}
      <BottomNav showDashboard={true} showAskAi={true} />
    </>
  );
}
