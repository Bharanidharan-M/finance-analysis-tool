import { useEffect, useState } from "react";
import API from "../api/api";
import ReactApexChart from "react-apexcharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function VarianceChart() {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  useEffect(() => {
    API.get("/analytics/variance").then(res => {
      setData(res.data);
      setFilteredData(res.data);
    });
  }, []);

  useEffect(() => {
    let filtered = data;
    if (selectedCategory) {
      filtered = data.filter(item => item.product_name === selectedCategory);
    }
    setFilteredData(filtered);
  }, [data, selectedCategory]);

  const options = {
    chart: {
      type: 'bar',
      height: 350,
      stacked: false,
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
            filename: 'variance-analysis',
            columnDelimiter: ',',
            headerCategory: 'Product',
            headerValue: 'Actual,Planned',
          },
          png: {
            filename: 'variance-analysis',
          },
          svg: {
            filename: 'variance-analysis',
          },
        },
      },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 1000,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '55%',
        endingShape: 'rounded',
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['transparent'],
    },
    xaxis: {
      categories: filteredData.map(item => item.product_name),
    },
    yaxis: {
      title: {
        text: 'Sales ($)',
      },
      labels: {
        formatter: (value) => `$${value.toLocaleString()}`,
      },
    },
    fill: {
      opacity: 1,
    },
    tooltip: {
      y: {
        formatter: (value) => `$${value.toLocaleString()}`,
      },
    },
    colors: ['#8b5cf6', '#a78bfa'],
  };

  const series = [
    {
      name: 'Actual Sales',
      data: filteredData.map(item => item.actual_sales),
    },
    {
      name: 'Planned Sales',
      data: filteredData.map(item => item.planned_sales),
    },
  ];

  const exportToPDF = () => {
    const chartElement = document.querySelector('.apexcharts-canvas');
    html2canvas(chartElement).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF();
      pdf.addImage(imgData, 'PNG', 10, 10, 180, 100);
      pdf.save('variance-analysis.pdf');
    });
  };

  const categories = [...new Set(data.map(item => item.product_name))];

  return (
    <div className="chart-container">
      <h3 className="chart-title">Variance Analysis</h3>
      <div className="chart-filters" style={{ marginBottom: '20px' }}>
        <label>Filter by Product: </label>
        <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
          <option value="">All Products</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <button onClick={exportToPDF} style={{ marginLeft: '10px' }}>Export PDF</button>
      </div>
      <div id="variance-chart">
        <ReactApexChart options={options} series={series} type="bar" height={350} />
      </div>
    </div>
  );
}