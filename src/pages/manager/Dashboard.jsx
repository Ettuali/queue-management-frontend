import React, { useState, useEffect } from "react";
import api from "../../api/api";
import {
  Users,
  CheckCircle,
  Clock,
  Timer,
  TrendingUp,
  MapPin,
  Activity,
  Search,
  ExternalLink,
  Loader2,
  FileSpreadsheet,
} from "lucide-react";


const StatusBadge = ({ served, total }) => {
  const percentage = total > 0 ? (served / total) * 100 : 0;
  if (percentage > 80)
    return (
      <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-600 text-[10px] font-bold border border-emerald-100 uppercase">
        High Efficiency
      </span>
    );
  if (percentage > 40)
    return (
      <span className="px-2 py-1 rounded-md bg-amber-50 text-amber-600 text-[10px] font-bold border border-amber-100 uppercase">
        Moderate
      </span>
    );
  return (
    <span className="px-2 py-1 rounded-md bg-slate-50 text-slate-500 text-[10px] font-bold border border-slate-100 uppercase">
      Standby
    </span>
  );
};

const KpiCard = ({ title, value, subValue, icon: Icon, colorClass, trend }) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between min-h-200px">
    <div className="flex justify-between items-start">
      <div
        className={`w-12 h-12 flex items-center justify-center rounded-2xl ${colorClass} shadow-sm`}
      >
        <Icon size={24} className="text-white" />
      </div>
      <div
        className={`flex items-center gap-1 text-[11px] font-bold ${trend.includes("-") ? "text-slate-400" : "text-emerald-500"}`}
      >
        <TrendingUp
          size={12}
          className={trend.includes("-") ? "rotate-180" : ""}
        />{" "}
        {trend}
      </div>
    </div>
    <div className="mt-4">
      <h3 className="text-3xl font-black text-slate-800 tracking-tight">
        {value}
      </h3>
      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">
        {title}
      </p>
      <p className="text-[12px] text-emerald-500 font-semibold mt-2">
        {subValue}
      </p>
    </div>
  </div>
);

export default function ManagerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

const fetchData = async () => {
  try {
    const response = await api.get("/manager/dashboard");
    setData(response.data);
  } catch (err) {
    console.error("Fetch error", err);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchData();
  }, []);

  // --- CSV EXPORT LOGIC ---
  const handleExportCSV = () => {
    if (!data || !data.agents.topAgents) return;

    const agents = data.agents.topAgents;
    // Define headers
    const headers = [
      "Rank",
      "Agent Name",
      "Branch",
      "Tickets Served",
      "KPI Score",
    ];

    // Map data to rows
    const rows = agents.map((agent) => [
      agent.rank,
      agent.agentName,
      agent.branchName,
      agent.ticketsServed,
      agent.kpiScore,
    ]);

    // Construct CSV content
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    // Create download link
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `Agent_Performance_Report_${new Date().toISOString().split("T")[0]}.csv`,
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading)
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-500 mb-2" size={32} />
        <p className="text-slate-400 font-medium text-sm">
          Syncing Manager Data...
        </p>
      </div>
    );

  const filteredAgents = data.agents.topAgents.filter(
    (agent) =>
      agent.agentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.branchName.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-8 p-4">
      

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight text-[#164778]">
            Manager Insights
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-1">
            Real-time multi-branch performance overview
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search agents or branches..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-[#164778] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-800 transition-all active:scale-95"
          >
            <FileSpreadsheet size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* Top KPIs Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          title="Total Tickets"
          value={data.kpis.totalTickets}
          subValue="Cumulative volume today"
          icon={Users}
          colorClass="bg-blue-500"
          trend="+12%"
        />
        <KpiCard
          title="Served Tickets"
          value={data.kpis.completedTickets}
          subValue={`${Math.round((data.kpis.completedTickets / data.kpis.totalTickets) * 100)}% completion`}
          icon={CheckCircle}
          colorClass="bg-emerald-500"
          trend="+5%"
        />
        <KpiCard
          title="Avg Wait Time"
          value={`${(data.kpis.avgWaitTime / 60).toFixed(1)}m`}
          subValue="System average"
          icon={Clock}
          colorClass="bg-orange-500"
          trend="-8%"
        />
        <KpiCard
          title="Avg Service"
          value={`${Math.round(data.kpis.avgServiceTime / 60)}m`}
          subValue="Active duration"
          icon={Timer}
          colorClass="bg-violet-500"
          trend="+2%"
        />
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Agent Performance Table */}
        <div className="col-span-12 lg:col-span-8 bg-white rounded-32px border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
            <h3 className="text-lg font-black text-slate-800 tracking-tight">
              Agent Leaderboard
            </h3>
            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">
              Live Sync
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/50">
                <tr className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                  <th className="px-8 py-5">Rank</th>
                  <th className="px-8 py-5">Agent Details</th>
                  <th className="px-8 py-5 text-center">Branch</th>
                  <th className="px-8 py-5 text-center">Served</th>
                  <th className="px-8 py-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredAgents.map((agent) => (
                  <tr
                    key={agent.agentId}
                    className="hover:bg-slate-50/50 transition-colors group"
                  >
                    <td className="px-8 py-5">
                      <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-500 text-xs">
                        {agent.rank}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="font-bold text-slate-800 text-sm">
                        {agent.agentName}
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">
                        ID: #{agent.agentId}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-center text-xs font-bold text-slate-500 uppercase">
                      {agent.branchName}
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg font-black text-sm">
                        {agent.ticketsServed}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <StatusBadge
                        served={agent.ticketsServed}
                        total={data.kpis.totalTickets / 2}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side Column */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
          {/* Branch Comparison */}
          <div className="bg-white p-8 rounded-32px border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-blue-50 rounded-xl text-blue-500">
                <MapPin size={20} />
              </div>
              <h3 className="text-md font-black text-slate-800 tracking-tight">
                Branch Load
              </h3>
            </div>
            <div className="space-y-6">
              {data.branches.map((branch, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-slate-600 uppercase tracking-tight">
                      {branch.branch}
                    </span>
                    <span className="text-[10px] font-black text-slate-400">
                      {branch.totalTickets} Tickets
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#164778] h-full transition-all duration-1000"
                      style={{
                        width: `${(branch.totalTickets / data.kpis.totalTickets) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Service Distribution */}
          <div className="bg-white p-8 rounded-32px border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-violet-50 rounded-xl text-violet-500">
                <Activity size={20} />
              </div>
              <h3 className="text-md font-black text-slate-800 tracking-tight">
                Service Mix
              </h3>
            </div>
            <div className="space-y-5">
              {data.services.map((svc) => (
                <div
                  key={svc.service}
                  className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-100"
                >
                  <div>
                    <p className="text-xs font-black text-slate-700 uppercase tracking-tight">
                      {svc.service}
                    </p>
                    <p className="text-[10px] text-slate-400 font-bold">
                      {svc.totalTickets} Served
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-[#164778]">
                      {Math.round(svc.avgServiceTime / 60)}m
                    </p>
                    <p className="text-[9px] text-slate-300 font-bold uppercase">
                      Avg Dur.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
