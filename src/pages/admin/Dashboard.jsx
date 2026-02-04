import React, { useState, useEffect } from "react";
import { Layout, Row, Col, Button, Select, Space } from "antd";
import Chart from "react-apexcharts";
import axios from "axios";
import "remixicon/fonts/remixicon.css";
import api from "../../api/api";
const { Content } = Layout;
const { Option } = Select;

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState("monthly");

  const brandPrimary = "#164778";
  const brandSuccess = "#1F8C69";
  const brandWarning = "#f59e0b";

 useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get(
          `/admin/analytics/dashboard-stats`,
          { params: { period } }
        );
        setData(res.data);
      } catch (err) {
        console.error("Dashboard Fetch Error:", err);
      }
    };
    fetchStats();
  }, [period]);

  if (!data)
    return (
      <div className="p-20 text-center font-bold tracking-tighter text-slate-300 animate-pulse">
        INITIALIZING ANALYTICS ENGINE...
      </div>
    );

  // --- CHART CONFIGURATIONS ---

  // 1. Volume Trends
  const trendOptions = {
    chart: { type: "area", toolbar: { show: false }, zoom: { enabled: false } },
    colors: [brandPrimary],
    stroke: { curve: "smooth", width: 3 },
    fill: {
      type: "gradient",
      gradient: { shadeIntensity: 1, opacityFrom: 0.5, opacityTo: 0 },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: data.trends.map((t) => t.label),
      labels: { style: { colors: "#94a3b8", fontWeight: 600 } },
    },
    yaxis: { labels: { style: { colors: "#94a3b8" } } },
    grid: { borderColor: "#f1f5f9" },
  };

  // 2. Efficiency Rate
  const completionRate =
    data.summary.totalTickets > 0
      ? Math.round(
          (data.summary.completedTickets / data.summary.totalTickets) * 100,
        )
      : 0;

  const completionOptions = {
    chart: { type: "radialBar" },
    plotOptions: {
      radialBar: {
        hollow: { size: "70%" },
        dataLabels: {
          name: {
            show: true,
            color: "#64748b",
            fontSize: "13px",
            offsetY: -10,
          },
          value: {
            show: true,
            color: brandPrimary,
            fontSize: "30px",
            fontWeight: "bold",
            offsetY: 5,
          },
        },
      },
    },
    colors: [brandSuccess],
    labels: ["System Efficiency"],
  };

  // 3. Managerial Oversight (For Imran and others)
  const managerOptions = {
    chart: { type: "bar", toolbar: { show: false } },
    plotOptions: {
      bar: { borderRadius: 10, columnWidth: "50%", distributed: true },
    },
    colors: [brandPrimary, "#6366f1", brandSuccess],
    xaxis: {
      categories: data.managerPerformance.map((m) => m.managerName),
      labels: { style: { fontWeight: 700, colors: "#64748b" } },
    },
    dataLabels: { enabled: false },
    legend: { show: false },
  };

  // 4. Branch Load
  const branchOptions = {
    chart: { type: "bar", toolbar: { show: false } },
    plotOptions: { bar: { borderRadius: 8, columnWidth: "40%" } },
    xaxis: {
      categories: data.rankings.branches.map((b) => b.name),
      labels: { style: { colors: "#94a3b8", fontWeight: 600 } },
    },
    colors: [brandWarning],
    grid: { show: false },
  };

  return (
    <Content className="p-2 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter m-0">
            System <span style={{ color: brandPrimary }}>Pulse</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-2">
            Enterprise Command Center
          </p>
        </div>
        <Space>
          <Select defaultValue="monthly" onChange={setPeriod} className="w-32">
            <Option value="weekly">Weekly</Option>
            <Option value="monthly">Monthly</Option>
            <Option value="yearly">Yearly</Option>
          </Select>
          <Button
            icon={<i className="ri-download-2-line"></i>}
            className="rounded-xl border-none bg-white shadow-sm font-bold"
          >
            Export Report
          </Button>
        </Space>
      </div>

      {/* KPI CARDS */}
      <Row gutter={[24, 24]}>
        {[
          {
            title: "Total Tickets",
            val: data.summary.totalTickets,
            icon: "ri-ticket-2-fill",
            color: brandPrimary,
          },
          {
            title: "Active Agents",
            val: data.summary.totalAgents,
            icon: "ri-user-star-fill",
            color: brandSuccess,
          },
          {
            title: "Avg Wait",
            val: (data.rankings.branches[0]?.avgWait || 0) + "m",
            icon: "ri-time-fill",
            color: brandWarning,
          },
          {
            title: "Live Counters",
            val: data.summary.activeCounters,
            icon: "ri-window-fill",
            color: "#6366f1",
          },
        ].map((kpi, i) => (
          <Col xs={24} sm={12} lg={6} key={i}>
            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex items-center justify-between group hover:border-indigo-500 transition-all cursor-default">
              <div>
                <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1">
                  {kpi.title}
                </p>
                <h2 className="text-3xl font-black text-slate-800 m-0">
                  {kpi.val}
                </h2>
              </div>
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-all"
                style={{ backgroundColor: `${kpi.color}10`, color: kpi.color }}
              >
                <i className={kpi.icon}></i>
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* MAIN CHARTS */}
      <Row gutter={[24, 24]} className="mt-8">
        <Col xs={24} lg={16}>
  <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-50 h-full">
    <h3 className="font-black text-slate-800 uppercase tracking-tight text-lg mb-8">
      Ticket Volume History
    </h3>
    {/* Adding key={period} forces the chart to refresh categories/labels */}
    <Chart 
      key={period} 
      options={trendOptions} 
      series={[{ name: "Tickets", data: data.trends.map((t) => t.value) }]} 
      type="area" 
      height={320} 
    />
  </div>
</Col>

        <Col xs={24} lg={8}>
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-50 flex flex-col items-center justify-center h-full">
            <h3 className="font-black text-slate-800 uppercase tracking-tight text-lg mb-4">
              Service Efficiency
            </h3>
            <Chart
              options={completionOptions}
              series={[completionRate]}
              type="radialBar"
              height={350}
            />
            <p className="text-slate-400 text-[11px] font-bold uppercase text-center px-6 tracking-wider">
              Ratio of Completed vs Generated Tickets
            </p>
          </div>
        </Col>
      </Row>

      {/* MANAGER & BRANCH SECTION */}
      <Row gutter={[24, 24]} className="mt-8">
        <Col xs={24} lg={12}>
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-50">
            <h3 className="font-black text-slate-800 uppercase tracking-tight text-lg mb-6 text-center">
              Managerial Oversight
            </h3>
            <Chart
              options={managerOptions}
              series={[
                {
                  name: "Volume",
                  data: data.managerPerformance.map((m) => m.totalTickets),
                },
              ]}
              type="bar"
              height={280}
            />
            <div className="grid grid-cols-2 gap-4 mt-4">
              {data.managerPerformance.slice(0, 2).map((m, i) => (
                <div
                  key={i}
                  className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100"
                >
                  <p className="text-[9px] font-black text-indigo-600 uppercase m-0">
                    {m.branchName}
                  </p>
                  <p className="font-bold text-slate-800 m-0">
                    {m.managerName}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Col>

        <Col xs={24} lg={12}>
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-50 h-full">
            <h3 className="font-black text-slate-800 uppercase tracking-tight text-lg mb-6">
              Branch Distribution
            </h3>
            <Chart
              options={branchOptions}
              series={[
                {
                  name: "Volume",
                  data: data.rankings.branches.map((b) => b.volume),
                },
              ]}
              type="bar"
              height={280}
            />
          </div>
        </Col>
      </Row>
    </Content>
  );
};

export default AdminDashboard;
