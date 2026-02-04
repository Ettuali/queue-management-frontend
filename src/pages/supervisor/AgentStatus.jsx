import React, { useState, useEffect } from 'react';
import { User, CheckCircle, Coffee, XCircle, RefreshCw, Clock, Ticket, Activity } from 'lucide-react';
import api from "../../api/api";


// Shared Components
import { DataTable } from "../../components/DataTable";
import Breadcrumbs from "../../components/Breadcrumbs";

const AgentStatus = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- PAGINATION STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

const fetchMergedStatus = async () => {
  try {
    setLoading(true);

    const [dashRes, statusRes] = await Promise.all([
      api.get("/supervisor/dashboard"),
      api.get("/supervisor/agents/status"),
    ]);

    if (dashRes.data.success && statusRes.data.success) {
      const mergedData = dashRes.data.data.agentsStatus.map((liveAgent) => {
        const perfData = statusRes.data.agents.find(
          (a) => a.agentId === liveAgent.agentId
        );

        return {
          ...liveAgent,
          ...perfData,
        };
      });

      setAgents(mergedData);
    }
  } catch (err) {
    console.error("Failed to sync agent data", err);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchMergedStatus();
  const interval = setInterval(fetchMergedStatus, 30000);
  return () => clearInterval(interval);
}, []);


  // --- TABLE LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentData = agents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(agents.length / itemsPerPage);

  const columns = [
    {
      label: "Agent Info",
      key: "agentName",
      render: (name, agent) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-sm uppercase border border-indigo-100">
            {name?.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-700">{name}</p>
            <p className="text-[11px] text-slate-400 font-medium">{agent.counter || 'No Counter Assigned'}</p>
          </div>
        </div>
      )
    },
    {
      label: "Live Shift",
      key: "activeTime",
      render: (activeTime, agent) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Clock size={12} className="text-slate-300" />
            <span>In: <span className="font-semibold text-slate-600">{agent.login || '--'}</span></span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Activity size={12} className="text-slate-300" />
            <span>Work: <span className="font-semibold text-slate-600">{activeTime || '00:00:00'}</span></span>
          </div>
        </div>
      )
    },
    {
      label: "Served",
      key: "servedToday",
      align: "center",
      render: (val) => (
        <div className="inline-flex flex-col items-center justify-center bg-slate-50 rounded-lg px-3 py-1 border border-slate-100">
          <span className="text-xs font-black text-slate-700">{val || 0}</span>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Done</span>
        </div>
      )
    },
    {
      label: "Active Ticket",
      key: "ticket_number",
      render: (val) => val ? (
        <div className="flex items-center gap-2">
          <Ticket size={14} className="text-indigo-400" />
          <span className="text-sm font-mono font-bold text-indigo-600">{val}</span>
        </div>
      ) : (
        <span className="text-xs text-slate-300 font-medium italic">Idle / No Ticket</span>
      )
    },
    {
      label: "Status",
      key: "status",
      align: "right",
      render: (status) => (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border shadow-sm ${
          status === 'ACTIVE' 
            ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
            : status === 'OFFLINE' 
            ? 'bg-slate-50 text-slate-400 border-slate-200' 
            : 'bg-amber-50 text-amber-600 border-amber-100'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-current'}`}></span>
          {status}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs />

      <header className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Agent Monitoring</h1>
          <p className="text-slate-500 text-sm">Combined live status and shift performance</p>
        </div>
        <button 
          onClick={fetchMergedStatus}
          className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm group"
        >
          <RefreshCw className={`${loading ? 'animate-spin' : ''} text-slate-400 group-hover:text-indigo-600`} size={20} />
        </button>
      </header>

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
  );
};

export default AgentStatus;