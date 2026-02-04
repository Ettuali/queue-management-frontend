import React, { useState, useEffect } from 'react';
import { Tag, Select, Row, Col } from 'antd';
import { BarChart3, Clock, Eye } from 'lucide-react'; // Using Lucide as StatCard expects
import api from '../api/api'; 
import Chart from 'react-apexcharts';
import { DataTable } from '../components/DataTable';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard'; // Switched to your confirmed working component
import { PrimaryButton } from '../components/Button'; 
import 'remixicon/fonts/remixicon.css';

const { Option } = Select;

const AgentReport = () => {
  const [agents, setAgents] = useState([]);
  const [range, setRange] = useState('daily');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [agentDetails, setAgentDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  const brandPrimary = '#164778';

  // 1. Fetch Main Table Data
  const fetchAgents = async () => {
    setLoading(true);
    try {
      // Using your 'api' interceptor for automatic base URL and token handling
      const res = await api.get(`/reports/agents?range=${range}`);
      setAgents(res.data.data);
    } catch (err) {
      console.error("Fetch Agents Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, [range]);

  // 2. Fetch Single Agent Stats for Drill-Down
  const handleViewAgent = async (agentId) => {
    try {
      const res = await api.get(`/reports/agents/${agentId}?range=${range}`);
      console.log("Agent Profile Data:", res.data.data);
      setAgentDetails(res.data.data);
      setIsModalOpen(true);
    } catch (err) {
      console.error("Fetch Agent Profile Error:", err);
    }
  };

  // 3. Define Table Columns (Matching DataTable 'label/key' structure)
  const columns = [
    { 
      label: 'Agent Name', 
      key: 'agentName', 
      render: (text) => <span className="font-bold text-slate-800">{text}</span> 
    },
    { label: 'Branch', key: 'branchName' },
    { 
      label: 'Tickets Served', 
      key: 'ticketsServed',
      render: (count) => <span className="font-black text-indigo-600">{count || 0}</span>
    },
    { 
      label: 'Avg Speed', 
      key: 'avgServiceTime',
      render: (time) => {
        const val = time || 0;
        return (
          <Tag color={val < 5 ? 'green' : 'orange'} className="rounded-md font-bold border-none">
            {val} mins
          </Tag>
        );
      }
    },
  ];

  return (
    <div className="p-8 bg-[#F6F8FA] min-h-screen">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter m-0">
            Agent <span style={{ color: brandPrimary }}>Productivity</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">
            Staff Efficiency Metrics
          </p>
        </div>
        <Select 
          defaultValue="daily" 
          style={{ width: 160 }} 
          onChange={(value) => setRange(value)}
          className="rounded-xl overflow-hidden shadow-sm"
        >
          <Option value="daily">Present</Option>
          <Option value="weekly">Weekly</Option>
          <Option value="monthly">Monthly</Option>
          <Option value="yearly">Yearly</Option>
        </Select>
      </div>

      {/* MAIN DATA TABLE */}
      <DataTable 
        columns={columns} 
        data={agents} 
        loading={loading}
        actions={(row) => (
          <PrimaryButton 
            onClick={() => handleViewAgent(row.id)}
            className="text-[10px] py-1 h-8 uppercase font-bold"
          >
            <Eye size={14} className="mr-1" /> View Stats
          </PrimaryButton>
        )}
      />

      {/* DRILL-DOWN MODAL */}
      <Modal 
        title="Agent Performance"
        open={isModalOpen} // Prop name from your Modal.jsx
        onClose={() => setIsModalOpen(false)}
      >
        {agentDetails ? (
          <div className="space-y-6">
            <div className="border-b border-slate-50 pb-2">
              <h2 className="text-xl font-bold text-slate-800 m-0">
                {agentDetails.summary?.name || 'Agent Profile'}
              </h2>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                {agentDetails.summary?.branch || 'General'}
              </p>
            </div>

            <Row gutter={[12, 12]}>
              <Col span={12}>
                <StatCard 
                  title="Served" 
                  value={Number(agentDetails.summary?.totalServed) || 0} 
                  icon={BarChart3} // Passing the Lucide component directly
                />
              </Col>
              <Col span={12}>
                <StatCard 
                  title="Speed" 
                  value={Number(agentDetails.summary?.avgSpeed) || 0} 
                  icon={Clock} // Passing the Lucide component directly
                />
              </Col>
            </Row>

            <div className="bg-slate-50 p-6 rounded-[24px] border border-slate-100">
              <h4 className="font-black text-slate-400 mb-6 uppercase text-[10px] tracking-[0.2em]">
                Trend Analysis ({range})
              </h4>
              
              {agentDetails.trend && agentDetails.trend.length > 0 ? (
                <Chart 
                  options={{
                    chart: { type: 'bar', toolbar: { show: false } },
                    plotOptions: { bar: { borderRadius: 4, columnWidth: '40%' } },
                    xaxis: { 
                      categories: agentDetails.trend.map(t => t.label),
                      labels: { style: { colors: '#94a3b8', fontWeight: 700, fontSize: '10px' } }
                    },
                    colors: [brandPrimary],
                    dataLabels: { enabled: false },
                    grid: { borderColor: '#f1f5f9', strokeDashArray: 4 }
                  }} 
                  series={[{ name: 'Tickets', data: agentDetails.trend.map(t => t.value) }]} 
                  type="bar" 
                  height={220} 
                />
              ) : (
                <div className="py-12 text-center text-slate-300 font-bold uppercase text-[10px] tracking-widest">
                  No activity trend to display
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-20 text-center text-slate-400 font-bold animate-pulse uppercase tracking-widest">
            Fetching Data...
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AgentReport;