import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from "../../api/api";
import { ArrowLeft } from 'lucide-react';

// Shared Components
import { DataTable } from "../../components/DataTable";
import Breadcrumbs from "../../components/Breadcrumbs";
import AnalyticCard from "../../components/AnalyticCard";
import CustomRecharts from "../../components/Recharts";

const AgentMonthlyPerformance = () => {
  const { agentId } = useParams();
  const navigate = useNavigate();
  const [performanceData, setPerformanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState("2026-01");

  // --- PAGINATION STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
  const fetchMonthlyData = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        "/manager/agents/performance/monthly",
        {
          params: { agentId, month: selectedMonth },
        }
      );

      const formattedData = response.data.data.map((item) => ({
        ...item,
        displayDate: new Date(item.date).toLocaleDateString("en-GB"),
      }));

      setPerformanceData(formattedData);
    } catch (err) {
      console.error("Error fetching monthly performance", err);
    } finally {
      setLoading(false);
    }
  };

  fetchMonthlyData();
}, [agentId, selectedMonth]);


  // --- TABLE PAGINATION LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentData = performanceData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(performanceData.length / itemsPerPage);

  const columns = [
    { 
      label: "Service Date", 
      key: "displayDate",
      render: (text) => <span className="font-medium">{text}</span>
    },
    { 
      label: "Tickets", 
      key: "ticketsServed",
      render: (val) => <span className="font-bold">{val}</span>
    },
    { 
      label: "Avg Duration", 
      key: "avgServiceTime",
      render: (val) => <span className="font-mono text-blue-600 font-semibold">{val}s</span>
    },
  ];

  if (loading) return <div className="p-10 text-center text-slate-500 animate-pulse font-medium tracking-widest uppercase text-xs">Syncing Statistics...</div>;

  return (
    <div className="space-y-6 p-4">
      <Breadcrumbs />

      {/* Header with Go Back Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
            title="Go Back"
          >
            <ArrowLeft size={20} strokeWidth={2.5} />
          </button>
          
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Monthly Performance</h1>
            <p className="text-slate-500 font-medium text-sm">Agent Reference: <span className="text-[#164778] font-bold">#{agentId}</span></p>
          </div>
        </div>

        <input 
          type="month" 
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-[#164778] transition-all cursor-pointer"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnalyticCard title="Daily Tickets Served">
          <CustomRecharts 
            type="line" 
            data={performanceData} 
            xKey="displayDate" 
            dataKey="ticketsServed" 
            color="#f97316" 
          />
        </AnalyticCard>

        <AnalyticCard title="Avg Service Time (Seconds)">
          <CustomRecharts 
            type="bar" 
            data={performanceData} 
            xKey="displayDate" 
            dataKey="avgServiceTime" 
            color="#64748b" 
          />
        </AnalyticCard>
      </div>

      {/* Daily Data Log Table */}
      <div className="pt-2">
        <div className="px-2 mb-4">
           <h3 className="text-lg font-bold text-slate-800">Daily Data Log</h3>
           <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Historical record for {selectedMonth}</p>
        </div>
        
        <DataTable
          columns={columns}
          data={currentData}
          loading={loading}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(size) => {
            setItemsPerPage(size);
            setCurrentPage(1);
          }}
        />
      </div>
    </div>
  );
};

export default AgentMonthlyPerformance;