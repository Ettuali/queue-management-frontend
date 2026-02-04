import React, { useState, useEffect } from "react";
import { Tag, Select, Row, Col } from "antd";
import { Eye } from "lucide-react"; // Matching lucide-react usage
import api from "../../api/api";
import Chart from "react-apexcharts";

// Shared Components - Matching AdminUsers imports
import { DataTable } from "../../components/DataTable";
import { PrimaryButton, SecondaryButton } from "../../components/Button";
import Modal from "../../components/Modal";
import Breadcrumbs from "../../components/Breadcrumbs";

const { Option } = Select;

const AgentReport = () => {
  const [agents, setAgents] = useState([]);
  const [range, setRange] = useState("daily");
  const [loading, setLoading] = useState(false);

  // --- PAGINATION STATE (Aligned with AdminUsers) ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Modal State
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);

  const brandPrimary = "#164778";

  const fetchAgents = async () => {
    setLoading(true);
    try {
      // Note: If your backend supports pagination for reports,
      // add `page=${currentPage}&limit=${itemsPerPage}` here
      const res = await api.get(`/admin/reports/agents?range=${range}`);
      setAgents(res.data.data || []);
    } catch (err) {
      console.error("Fetch Agents Error:", err);
      setAgents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, [range]);

  const handleViewAgent = async (agent) => {
    try {
      const res = await api.get(`/admin/reports/agents/${agent.id}?range=${range}`);
      setSelectedAgent(res.data.data);
      setIsViewModalOpen(true);
    } catch (err) {
      console.error("Fetch Agent Profile Error:", err);
    }
  };

  // Logic for Local Pagination (if backend doesn't handle it for reports yet)
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentData = agents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(agents.length / itemsPerPage);

  const columns = [
    {
      label: "Agent Name",
      key: "agentName",
      render: (text) => (
        <span className="font-bold text-slate-800">{text}</span>
      ),
    },
    { label: "Branch", key: "branchName" },
    {
      label: "Tickets Served",
      key: "ticketsServed",
      render: (count) => (
        <span className="font-black text-indigo-600">{count || 0}</span>
      ),
    },
    {
      label: "Avg Speed",
      key: "avgServiceTime",
      render: (time) => (
        <Tag
          color={(time || 0) < 5 ? "green" : "orange"}
          className="rounded-md font-bold border-none uppercase text-[10px]"
        >
          {time || 0} mins
        </Tag>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs />

      {/* Header - Aligned with AdminUsers */}
      <div className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-2xl font-bold text-[#164778]">
            Agent Productivity
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Monitor staff efficiency and ticket handling metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Period:
          </span>
          <Select
            defaultValue="daily"
            style={{ width: 140 }}
            onChange={(value) => {
              setRange(value);
              setCurrentPage(1);
            }}
            className="rounded-xl shadow-sm border-none font-bold text-slate-700"
          >
            <Option value="daily">Today</Option>
            <Option value="weekly">This Week</Option>
            <Option value="monthly">This Month</Option>
            <Option value="yearly">This Year</Option>
          </Select>
        </div>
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
        actions={(agent) => (
          <div className="flex justify-end">
            <button
              onClick={() => handleViewAgent(agent)}
              className="p-2 text-slate-400 hover:text-[#164778] transition-all hover:bg-slate-50 rounded-xl"
            >
              <Eye size={18} />
            </button>
          </div>
        )}
      />

      {/* VIEW PERFORMANCE MODAL */}
      <Modal
        open={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Performance Insights"
      >
        {selectedAgent ? (
          <div className="space-y-6">
            <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4 border border-slate-100">
              <div className="w-12 h-12 bg-[#164778] rounded-2xl flex items-center justify-center text-white font-bold text-xl">
                {selectedAgent.summary?.name?.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-slate-800">
                  {selectedAgent.summary?.name}
                </p>
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">
                  {selectedAgent.summary?.branch}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#f8fafc] p-4 rounded-2xl border border-slate-100 text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  Served
                </p>
                <h3 className="text-2xl font-black text-[#164778]">
                  {selectedAgent.summary?.totalServed ?? 0}
                </h3>
              </div>
              <div className="bg-[#f8fafc] p-4 rounded-2xl border border-slate-100 text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  Avg Speed
                </p>
                <h3 className="text-2xl font-black text-[#1F8C69]">
                  {selectedAgent.summary?.avgSpeed ?? 0}m
                </h3>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
                Volume Trend ({range})
              </p>
              <Chart
                options={{
                  chart: { type: "bar", toolbar: { show: false } },
                  plotOptions: { bar: { borderRadius: 4, columnWidth: "45%" } },
                  xaxis: {
                    categories: (selectedAgent.trend || []).map((t) => t.label),
                    labels: {
                      style: {
                        colors: "#94a3b8",
                        fontWeight: 700,
                        fontSize: "9px",
                      },
                    },
                  },
                  colors: [brandPrimary],
                  dataLabels: { enabled: false },
                  grid: { borderColor: "#f8fafc" },
                }}
                series={[
                  {
                    name: "Tickets",
                    data: (selectedAgent.trend || []).map((t) => t.value),
                  },
                ]}
                type="bar"
                height={200}
              />
            </div>

            <SecondaryButton
              className="w-full"
              onClick={() => setIsViewModalOpen(false)}
            >
              Close Panel
            </SecondaryButton>
          </div>
        ) : (
          <div className="py-20 text-center text-slate-300 font-bold uppercase tracking-widest text-xs animate-pulse">
            Loading Analytics...
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AgentReport;
