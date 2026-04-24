import { useEffect, useState } from "react";
import API from "../api/api";
import ReactApexChart from "react-apexcharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function KPI() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/analytics/kpi-summary").then(res => {
      setData(res.data);
      setLoading(false);
    }).catch(err => {
      console.error("KPI Error:", err);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="kpi-loading">Loading KPIs...</div>;
  }

  // Prepare data for pie chart
  const pieData = [
    { name: "Sales", value: data.total_sales || 0 },
    { name: "Cost", value: data.total_cost || 0 },
    { name: "Profit", value: data.total_profit || 0 },
  ].filter(item => item.value > 0);

  const formatCurrency = (value) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
    return `$${value?.toLocaleString() || 0}`;
  };

  const options = {
    chart: {
      type: 'pie',
      height: 350,
      toolbar: {
        show: true,
        tools: {
          download: true,
        },
        export: {
          csv: {
            filename: 'kpi-distribution',
            columnDelimiter: ',',
            headerCategory: 'Category',
            headerValue: 'Value',
          },
          png: {
            filename: 'kpi-distribution',
          },
          svg: {
            filename: 'kpi-distribution',
          },
        },
      },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 1000,
      },
    },
    labels: pieData.map(item => item.name),
    colors: ['#8b5cf6', '#f472b6', '#34d399'],
    legend: {
      position: 'bottom',
    },
    tooltip: {
      y: {
        formatter: (value) => formatCurrency(value),
      },
    },
    responsive: [{
      breakpoint: 480,
      options: {
        chart: {
          width: 200,
        },
        legend: {
          position: 'bottom',
        },
      },
    }],
  };

  const series = pieData.map(item => item.value);

  const exportToPDF = () => {
    const chartElement = document.querySelector('.apexcharts-canvas');
    if (chartElement) {
      html2canvas(chartElement).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF();
        pdf.addImage(imgData, 'PNG', 10, 10, 180, 100);
        pdf.save('kpi-distribution.pdf');
      });
    }
  };

  return (
    <div className="kpi-container">
      <div className="kpi-cards">
        <div className="kpi-card">
          <div className="kpi-icon sales-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Sales</span>
            <span className="kpi-value">{formatCurrency(data.total_sales)}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon cost-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
              <line x1="1" y1="10" x2="23" y2="10"></line>
            </svg>
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Cost</span>
            <span className="kpi-value">{formatCurrency(data.total_cost)}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon profit-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
              <polyline points="17 6 23 6 23 12"></polyline>
            </svg>
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Profit</span>
            <span className="kpi-value">{formatCurrency(data.total_profit)}</span>
          </div>
        </div>
      </div>

      {pieData.length > 0 && (
        <div className="kpi-chart">
          <h4 className="kpi-chart-title">Distribution</h4>
          <button onClick={exportToPDF} style={{ marginBottom: '10px' }}>Export PDF</button>
          <div id="kpi-chart">
            <ReactApexChart options={options} series={series} type="pie" height={350} />
          </div>
        </div>
      )}
    </div>
  );
}