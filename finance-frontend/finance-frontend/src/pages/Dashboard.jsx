import KPI from "../dashboard/KPI";
import TrendChart from "../dashboard/TrendChart";
import VarianceChart from "../dashboard/VarianceChart";
import SummaryDropdown from "../dashboard/SummaryDropdown";
import BottomNav from "../components/BottomNav";

export default function Dashboard() {
  return (
    <>
      <div className="dashboard-header">
        <h1>Dashboard</h1>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-card">
          <h2>KPI Summary</h2>
          <KPI />
        </div>

        <div className="dashboard-card">
          <TrendChart />
        </div>

        <div className="dashboard-card">
          <VarianceChart />
        </div>

        <div className="dashboard-card">
          <SummaryDropdown />
        </div>
      </div>

      {/* BOTTOM NAVIGATION: Only show AI Insights and Ask AI */}
      <div style={{ height: 80 }} /> {/* Spacer for fixed nav */}
      <BottomNav showAiInsights={true} showAskAi={true} />
    </>
  );
} 