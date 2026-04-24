import { useNavigate } from "react-router-dom";
import { useState } from "react";

/**
 * Props:
 * - showDashboard: boolean
 * - showAiInsights: boolean
 * - showAskAi: boolean
 * - disableDashboard: boolean
 * - disableAiInsights: boolean
 * - disableAskAi: boolean
 * - onDisabledClick: function (optional)
 */
export default function BottomNav({
  showDashboard = false,
  showAiInsights = false,
  showAskAi = false,
  disableDashboard = false,
  disableAiInsights = false,
  disableAskAi = false,
  onDisabledClick = null
}) {
  const navigate = useNavigate();
  const [tooltip, setTooltip] = useState("");

  const handleNav = (path, disabled, label) => {
    if (disabled) {
      setTooltip(`Please upload a file before accessing ${label}.`);
      if (onDisabledClick) onDisabledClick(label);
      setTimeout(() => setTooltip(""), 2000);
      return;
    }
    navigate(path);
  };

  return (
    <div style={{
      position: "fixed",
      bottom: 0,
      left: 0,
      width: "100%",
      display: "flex",
      justifyContent: "center",
      gap: "18px",
      background: "rgba(255,255,255,0.98)",
      padding: "16px 0 12px 0",
      boxShadow: "0 -2px 16px rgba(139,92,246,0.08)",
      zIndex: 1000
    }}>
      {showDashboard && (
        <button
          className={`nav-btn-purple`}
          style={{ opacity: disableDashboard ? 0.5 : 1, minWidth: 140 }}
          onClick={() => handleNav("/dashboard", disableDashboard, "Dashboard")}
          disabled={disableDashboard}
        >
          Dashboard
        </button>
      )}
      {showAiInsights && (
        <button
          className={`nav-btn-purple`}
          style={{ opacity: disableAiInsights ? 0.5 : 1, minWidth: 140 }}
          onClick={() => handleNav("/ai-insights", disableAiInsights, "AI Insights")}
          disabled={disableAiInsights}
        >
          AI Insights
        </button>
      )}
      {showAskAi && (
        <button
          className={`nav-btn-purple`}
          style={{ opacity: disableAskAi ? 0.5 : 1, minWidth: 140 }}
          onClick={() => handleNav("/ask-ai", disableAskAi, "Ask AI")}
          disabled={disableAskAi}
        >
          Ask AI
        </button>
      )}
      {tooltip && (
        <span style={{
          position: "absolute",
          bottom: "56px",
          left: "50%",
          transform: "translateX(-50%)",
          background: "#8b5cf6",
          color: "#fff",
          padding: "8px 18px",
          borderRadius: "10px",
          fontSize: 14,
          boxShadow: "0 2px 8px rgba(139,92,246,0.15)",
          zIndex: 2000
        }}>{tooltip}</span>
      )}
    </div>
  );
}