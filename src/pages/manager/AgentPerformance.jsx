import React, { useState, useEffect } from "react";
import api from "../../api/api";
import { useNavigate } from "react-router-dom";
import { BarChart3 } from "lucide-react";

// Components
import { DataTable } from "../../components/DataTable";
import Breadcrumbs from "../../components/Breadcrumbs";
import { PrimaryButton } from "../../components/Button";

const AgentPerformance = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // --- PAGINATION STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

useEffect(() => {
  const fetchAgents = async () => {
    try {
      const response = await api.get("/manager/agents");
      setAgents(response.data?.agents || []);
    } catch (err) {
      console.error("Error fetching agents", err);

      if (err.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  fetchAgents();
}, [navigate]);


  const getRankBadge = (rank) => {
    const base = "px-3 py-1 rounded-full text-xs font-bold";
    if (rank === 1) return `${base} bg-yellow-100 text-yellow-700 ring-1 ring-yellow-400`;
    if (rank === 2) return `${base} bg-slate-200 text-slate-700 ring-1 ring-slate-400`;
    if (rank === 3) return `${base} bg-orange-100 text-orange-700 ring-1 ring-orange-400`;
    return `${base} bg-blue-50 text-blue-600`;
  };

  // --- TABLE LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentData = agents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(agents.length / itemsPerPage);

  const columns = [
    {
      label: "Rank",
      key: "rank",
      render: (val) => <span className={getRankBadge(val)}>#{val}</span>,
    },
    {
      label: "Agent",
      key: "agentName",
      render: (text) => <span className="font-semibold text-slate-800">{text}</span>,
    },
    { label: "Branch", key: "branchName" },
    {
      label: "Tickets",
      key: "ticketsServed",
      render: (val) => <span className="font-medium">{val}</span>,
    },
    {
      label: "KPI",
      key: "kpiScore",
      render: (val) => <span className="font-bold text-orange-600">{val}%</span>,
    },
  ];

  return (
    <div className="space-y-6 p-4">
      <Breadcrumbs />

      <header className="px-2">
        <h1 className="text-2xl font-bold text-slate-900">Agent Performance</h1>
        <p className="text-slate-500 text-sm">Ranking based on KPI scores and Tickets Served</p>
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
        actions={(agent) => (
          <PrimaryButton
            onClick={() => navigate(`/manager/agents/${agent.agentId}`)}
            className="text-[10px] py-1 h-8 uppercase font-bold"
          >
            <BarChart3 size={14} className="mr-1" /> View Analytics
          </PrimaryButton>
        )}
      />
    </div>
  );
};

export default AgentPerformance;