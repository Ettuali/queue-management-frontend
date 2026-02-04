import React, { useState, useEffect, useCallback } from "react";
import Chart from "react-apexcharts";
import { TrendingUp, Clock, Users, RefreshCw, BarChart3 } from "lucide-react";
import api from "../../api/api";

// Shared Components
import Breadcrumbs from "../../components/Breadcrumbs";

const Reports = () => {
  const [reportData, setReportData] = useState({
    totalTickets: 0,
    served: 0,
    waiting: 0,
    cancelled: 0,
    avgWaitTime: 0,
    hourlyStats: [] 
  });

  const [range, setRange] = useState("today");
  const [loading, setLoading] = useState(false);

const fetchReports = useCallback(async () => {
  setLoading(true);
  try {
    const response = await api.get("/supervisor/reports", {
      params: { range },
    });

    if (response.data.success) {
      const data = response.data.data; // ✅ THIS WAS MISSING

      setReportData({
        totalTickets: data.totalTickets || 0,
        served: data.served || 0,
        cancelled: data.cancelled || 0,
        avgWaitTime: data.avgWaitTime || 0,
        hourlyStats: data.hourlyStats || [], // ✅ correct source
      });
    }
  } catch (err) {
    console.error("Fetch error:", err);
  } finally {
    setLoading(false);
  }
}, [range]);



  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Chart Data Processing
  const chartStats = reportData.hourlyStats || [];
  const categories = chartStats.map((d) => d.time || d.date || ""); 
  const seriesData = chartStats.map((d) => d.customers || d.count || 0);

  const commonOptions = {
    chart: {
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: 'Inter, sans-serif',
    },
    noData: {
      text: loading ? "Syncing Analytics..." : "No data available for this range",
      style: { color: '#94a3b8', fontSize: '12px', fontWeight: 600 }
    },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 3, colors: ['#164778'] },
    markers: { size: 4, colors: ['#164778'], strokeWidth: 2, hover: { size: 6 } },
    xaxis: {
      categories: categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: '#94a3b8', fontSize: '10px', fontWeight: 600 } }
    },
    yaxis: {
      labels: { style: { colors: '#94a3b8', fontSize: '10px', fontWeight: 600 } }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [20, 100, 100, 100]
      }
    },
    grid: { borderColor: '#f1f5f9', strokeDashArray: 4 },
    colors: ['#164778'],
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
        <div>
          <h1 className="text-2xl font-black text-[#164778] tracking-tight">Analytics & Reports</h1>
          <p className="text-slate-500 text-sm font-medium italic">
            {loading ? "Refreshing metrics..." : `Showing performance distribution for ${range}`}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
           <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            {['today', 'week', 'month'].map((option) => (
              <button
                key={option}
                onClick={() => setRange(option)}
                className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
                  range === option ? 'bg-white shadow-sm text-[#164778]' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <button 
            onClick={fetchReports}
            className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm group"
          >
            <RefreshCw className={`${loading ? 'animate-spin' : ''} text-slate-400 group-hover:text-[#164778]`} size={18} />
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Volume" value={reportData.totalTickets} icon={<BarChart3 size={18}/>} color="blue" />
        <StatCard title="Served Today" value={reportData.served} icon={<Users size={18}/>} color="emerald" />
        <StatCard title="Cancelled" value={reportData.cancelled} icon={<RefreshCw size={18}/>} color="red" />
        <StatCard title="Avg Wait" value={`${Math.round(reportData.avgWaitTime / 60)}m`} icon={<Clock size={18}/>} color="indigo" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-32px border border-slate-100 shadow-sm">
          <div className="mb-8">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Inflow Patterns</h3>
            <p className="text-xs font-bold text-slate-800">Traffic by {range === 'today' ? 'Hour' : 'Date'}</p>
          </div>
          <Chart
            options={{ ...commonOptions, plotOptions: { bar: { borderRadius: 6, columnWidth: '40%' } } }}
            series={[{ name: 'Customers', data: seriesData }]}
            type="bar"
            height={320}
          />
        </div>

        <div className="bg-white p-8 rounded-32px border border-slate-100 shadow-sm">
           <div className="mb-8">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Service Trends</h3>
            <p className="text-xs font-bold text-slate-800">Cumulative Ticket Activity</p>
          </div>
          <Chart
            options={commonOptions}
            series={[{ name: 'Volume', data: seriesData }]}
            type="area"
            height={320}
          />
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    red: "bg-red-50 text-red-600 border-red-100",
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100"
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2.5 rounded-xl border ${colors[color] || colors.blue}`}>
          {icon}
        </div>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{title}</p>
      </div>
      <h2 className="text-3xl font-black text-slate-900 tracking-tighter">{value || 0}</h2>
    </div>
  );
};

export default Reports;