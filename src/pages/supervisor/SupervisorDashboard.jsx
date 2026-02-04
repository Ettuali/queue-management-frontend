import React, { useState, useEffect } from "react";
import {
  Clock,
  Users,
  Activity,
  AlertCircle,
  RefreshCw,
  ChevronRight,
} from "lucide-react";
import Breadcrumbs from "../../components/Breadcrumbs";
import api from "../../api/api";


const SupervisorDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

const fetchData = async () => {
  try {
    setLoading(true);
    setError(null);

    const response = await api.get("/supervisor/dashboard");

    if (response.data.success) {
      setDashboardData(response.data.data);
    } else {
      setError(response.data.message || "Failed to fetch dashboard data");
    }
  } catch (err) {
    if (err.response?.status === 401) {
      setError("Unauthorized: Please log in again.");
    } else {
      setError(err.message || "Failed to fetch dashboard data");
    }
  } finally {
    setLoading(false);
  }
};


useEffect(() => {
  fetchData();
  const interval = setInterval(fetchData, 20000);
  return () => clearInterval(interval);
}, []);


  // Helper: Format large seconds from API (11159s -> 3h 5m)
  const formatSeconds = (totalSecs) => {
    if (!totalSecs || totalSecs === 0) return "0m";
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  if (loading)
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-slate-50">
        <RefreshCw className="w-8 h-8 text-[#164778] animate-spin mb-4" />
        <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">
          Syncing live queue stream...
        </p>
      </div>
    );

  if (error)
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="bg-white p-10 rounded-32px shadow-sm border border-red-100 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-slate-800 font-black text-xl tracking-tight">
            Sync Error
          </h2>
          <p className="text-slate-500 mt-2 mb-8 font-medium">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-[#164778] text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );

  const { queueHealth, waitingTickets, agentsStatus, countersLoad } =
    dashboardData;

  return (
    <div className="space-y-6">
      <Breadcrumbs />

      {/* Header Area */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 px-2">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-black tracking-tight text-[#164778]">
              Live Monitor
            </h1>
            <span className="inline-flex items-center px-3 py-1 rounded-lg text-[9px] font-black uppercase bg-emerald-50 text-emerald-600 border border-emerald-100 tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
              Live Feed
            </span>
          </div>
          <p className="text-slate-500 text-sm font-medium">
            Main Hub Control Room
          </p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Updated{" "}
          {new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </button>
      </header>

      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="In Queue"
          value={queueHealth.totalWaiting}
          icon={<Users size={18} />}
          subtext="Customers waiting"
        />
        <StatCard
          label="Processing"
          value={queueHealth.activeTickets}
          icon={<Activity size={18} />}
          subtext="Live sessions"
        />
        <StatCard
          label="Wait Trend"
          value={formatSeconds(queueHealth.avgWaitTime)}
          icon={<Clock size={18} />}
          subtext="Avg service speed"
        />
        <StatCard
          label="Live Health"
          value={queueHealth.queueStatus}
          isStatus
          subtext="System status"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Waiting Queue List */}
        <div className="lg:col-span-7 bg-white rounded-32px border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
              Queue Distribution
            </h3>
            <div className="px-3 py-1 bg-indigo-50 text-[#164778] rounded-lg text-[10px] font-black tracking-widest">
              {waitingTickets.length} TICKETS
            </div>
          </div>
          <div className="divide-y divide-slate-50 overflow-y-auto max-h-550px custom-scrollbar">
            {waitingTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="px-8 py-5 flex items-center justify-between hover:bg-slate-50 transition-all group"
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-[#164778] font-black text-sm shadow-sm group-hover:scale-105 transition-transform">
                    {ticket.ticket_number.slice(-3)}
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-800 tracking-tight">
                      {ticket.ticket_number}
                    </p>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-0.5">
                      Priority: {ticket.priority}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">
                    Queue Age
                  </p>
                  <p className="text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-lg inline-block">
                    {Math.floor(
                      (new Date() - new Date(ticket.created_at)) / 60000,
                    )}
                    m
                  </p>
                </div>
              </div>
            ))}
            {waitingTickets.length === 0 && (
              <div className="p-24 text-center">
                <div className="text-slate-100 mb-4 flex justify-center">
                  <Users size={48} />
                </div>
                <p className="text-slate-400 text-xs font-black uppercase tracking-widest">
                  No active traffic found
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Operations */}
        <div className="lg:col-span-5 space-y-6">
          {/* Agent Status */}
          <div className="bg-white rounded-32px border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-50 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50/30">
              Shift Monitoring
            </div>
            <div className="divide-y divide-slate-50">
              {agentsStatus.map((agent) => (
                <div
                  key={agent.agentId}
                  className="flex items-center justify-between px-8 py-5 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-700 tracking-tight">
                      {agent.agentName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                      {agent.ticket_number || "Idle"}
                    </span>
                  </div>
                  <span
                    className={`text-[9px] font-black px-3 py-1 rounded-lg border tracking-widest ${
                      agent.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                        : "bg-slate-50 text-slate-400 border-slate-100"
                    }`}
                  >
                    {agent.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Counter Load */}
          <div className="bg-white rounded-32px border border-slate-100 shadow-sm p-8">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">
              Workstation Load
            </h3>
            <div className="space-y-4">
              {countersLoad.map((counter) => (
                <div
                  key={counter.id}
                  className="group p-5 rounded-2xl border border-slate-100 bg-slate-50/30 hover:bg-white hover:border-blue-100 transition-all shadow-sm"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                        {counter.name}
                      </p>
                      <p
                        className={`text-xs font-black tracking-widest ${counter.load_status === "FREE" ? "text-emerald-600" : "text-amber-600"}`}
                      >
                        {counter.load_status}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-[#164778] tracking-tighter">
                        {counter.waitingCount}
                      </p>
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">
                        In Line
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, isStatus, subtext }) => (
  <div className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-sm transition-all hover:shadow-md group">
    <div className="flex items-center justify-between mb-4">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
        {label}
      </span>
      <div className="p-2.5 bg-slate-50 rounded-xl text-slate-400 group-hover:scale-110 transition-transform">
        {icon}
      </div>
    </div>
    <div
      className={`text-3xl font-black tracking-tighter leading-none ${isStatus && value === "NORMAL" ? "text-emerald-500" : "text-slate-800"}`}
    >
      {value}
    </div>
    <p className="text-[9px] font-black text-slate-400 mt-4 uppercase tracking-[0.15em] flex items-center gap-1.5">
      <div className="w-1 h-1 bg-blue-500 rounded-full"></div> {subtext}
    </p>
  </div>
);

export default SupervisorDashboard;
