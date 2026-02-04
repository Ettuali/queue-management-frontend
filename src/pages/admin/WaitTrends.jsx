import React, { useState, useEffect } from "react";
import { Select, Row, Col } from "antd";
import { Clock, TrendingUp, AlertCircle } from "lucide-react";
import api from "../../api/api";
import Chart from "react-apexcharts";

// Shared Components - Aligned with AdminUsers
import { DataTable } from "../../components/DataTable";
import Breadcrumbs from "../../components/Breadcrumbs";

const { Option } = Select;

const WaitTrends = () => {
  const [trends, setTrends] = useState([]);
  const [range, setRange] = useState("daily");
  const [loading, setLoading] = useState(false);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const brandPrimary = "#164778";
  const brandSuccess = "#1F8C69";

  const fetchTrends = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/reports/wait-trends?range=${range}`);
      setTrends(res.data.data || []);
    } catch (err) {
      console.error("Fetch Trends Error:", err);
      setTrends([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrends();
  }, [range]);

  // Local Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentData = trends.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(trends.length / itemsPerPage);

  const columns = [
    {
      label: "Time Period",
      key: "label",
      render: (text) => <span className="font-bold text-slate-700">{text}</span>,
    },
    {
      label: "Avg. Wait Time",
      key: "avgWait",
      render: (val) => (
        <span className={`font-black ${val > 15 ? 'text-red-500' : 'text-[#1F8C69]'}`}>
          {val || 0} mins
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs />

      {/* Header */}
      <div className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-2xl font-bold text-[#164778]">Wait Time Analysis</h1>
          <p className="text-slate-500 text-sm font-medium">Analyze "Rush Hour" patterns and average customer waiting periods.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">View:</span>
          <Select
            defaultValue="daily"
            style={{ width: 140 }}
            onChange={(value) => {
              setRange(value);
              setCurrentPage(1);
            }}
            className="rounded-xl shadow-sm border-none font-bold text-slate-700"
          >
            <Option value="daily">Hourly Today</Option>
            <Option value="weekly">Weekly View</Option>
            <Option value="monthly">Monthly View</Option>
          </Select>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="bg-white p-8 rounded-32px border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2 mb-8">
          <div className="p-2 bg-indigo-50 text-[#164778] rounded-lg">
            <TrendingUp size={20} />
          </div>
          <h2 className="text-sm font-black text-slate-700 uppercase tracking-widest">Wait Time Trend Line</h2>
        </div>

        <Chart 
          options={{
            chart: { 
              type: 'area', 
              toolbar: { show: false },
              zoom: { enabled: false }
            },
            stroke: { curve: 'smooth', width: 3 },
            fill: {
              type: 'gradient',
              gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.45,
                opacityTo: 0.05,
                stops: [20, 100]
              }
            },
            xaxis: { 
              categories: trends.map(t => t.label),
              labels: { style: { colors: '#94a3b8', fontWeight: 700, fontSize: '10px' } }
            },
            yaxis: {
              labels: { 
                formatter: (val) => `${val}m`,
                style: { colors: '#94a3b8', fontWeight: 700 } 
              }
            },
            colors: [brandPrimary],
            dataLabels: { enabled: false },
            grid: { borderColor: '#f8fafc', strokeDashArray: 4 },
            tooltip: { theme: 'light', x: { show: true } }
          }} 
          series={[{ name: 'Wait Time', data: trends.map(t => t.avgWait) }]} 
          type="area" 
          height={350} 
        />
      </div>

      {/* Data Detail Table */}
      <div className="pt-4">
        <div className="px-2 mb-4">
          <h3 className="text-lg font-bold text-slate-800">Raw Trend Data</h3>
          <p className="text-xs text-slate-400 font-medium">Tabular view of wait metrics for precise auditing.</p>
        </div>
        
        <DataTable
          columns={columns}
          data={currentData}
          loading={loading}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>
    </div>
  );
};

export default WaitTrends;