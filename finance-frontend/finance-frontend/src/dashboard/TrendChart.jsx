import { useEffect, useState } from "react";
import API from "../api/api";
import ReactApexChart from "react-apexcharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function TrendChart() {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  useEffect(() => {
    API.get("/analytics/trend").then(res => {
      setData(res.data);
      setFilteredData(res.data);
    });
  }, []);

  useEffect(() => {
    let filtered = data;
    if (dateRange.start && dateRange.end) {
      filtered = data.filter(item => {
        const date = new Date(item.date_id);
        return date >= new Date(dateRange.start) && date <= new Date(dateRange.end);
      });
    }
    setFilteredData(filtered);
  }, [data, dateRange]);

  const options = {
    chart: {
      type: 'area',
      height: 350,
      zoom: {
        enabled: true,
        type: 'x',
        autoScaleYaxis: true,
      },
      toolbar: {
        show: true,
        tools: {
          download: true,
          selection: true,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: true,
          reset: true,
        },
        export: {
          csv: {
            filename: 'sales-trend',
            columnDelimiter: ',',
            headerCategory: 'Date',
            headerValue: 'Sales',
          },
          png: {
            filename: 'sales-trend',
          },
          svg: {
            filename: 'sales-trend',
          },
        },
      },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 1000,
        animateGradually: {
          enabled: true,
          delay: 150,
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'vertical',
        shadeIntensity: 0.3,
        gradientToColors: undefined,
        inverseColors: false,
        opacityFrom: 0.7,
        opacityTo: 0.1,
        stops: [0, 90, 100],
      },
    },
    xaxis: {
      type: 'datetime',
      categories: filteredData.map(item => item.date_id),
    },
    yaxis: {
      labels: {
        formatter: (value) => `$${value.toLocaleString()}`,
      },
    },
    tooltip: {
      x: {
        format: 'dd MMM yyyy',
      },
      y: {
        formatter: (value) => `$${value.toLocaleString()}`,
      },
    },
    colors: ['#8b5cf6'],
  };

  const series = [{
    name: 'Sales',
    data: filteredData.map(item => item.sales),
  }];

  const exportToPDF = () => {
    const chartElement = document.querySelector('.apexcharts-canvas');
    html2canvas(chartElement).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF();
      pdf.addImage(imgData, 'PNG', 10, 10, 180, 100);
      pdf.save('sales-trend.pdf');
    });
  };

  return (
    <div className="chart-container">
      <h3 className="chart-title">Sales Trend</h3>
      <div className="chart-filters" style={{ marginBottom: '20px' }}>
        <label>Start Date: </label>
        <input
          type="date"
          value={dateRange.start}
          onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
        />
        <label style={{ marginLeft: '10px' }}>End Date: </label>
        <input
          type="date"
          value={dateRange.end}
          onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
        />
        <button onClick={exportToPDF} style={{ marginLeft: '10px' }}>Export PDF</button>
      </div>
      <div id="trend-chart">
        <ReactApexChart options={options} series={series} type="area" height={350} />
      </div>
    </div>
  );
}