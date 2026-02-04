import React, { useState, useEffect } from 'react';
import { Users, Clock, CheckCircle, Timer, Coffee, Calendar } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import api from "../../../api/api"; 
import Breadcrumbs from "../../../components/Breadcrumbs";

const AgentDashboard = () => {
  const [timeRange, setTimeRange] = useState('daily'); // Set daily as default
  const [dailyData, setDailyData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔥 FIX: Forces HH:mm by removing seconds from any string
  const formatToHHMM = (timeString) => {
    if (!timeString || timeString === '00:00:00') return '00:00';
    const parts = timeString.split(':');
    return parts.length >= 2 ? `${parts[0]}:${parts[1]}` : timeString;
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dailyRes, chartRes] = await Promise.all([
        api.get('/agent/performance'),
        api.get(`/agent/performance/weekly?range=${timeRange}`)
      ]);

      if (dailyRes.data.success) setDailyData(dailyRes.data.agent);
      if (chartRes.data.success) setChartData(chartRes.data.data);
    } catch (err) {
      console.error("Sync Error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [timeRange]);

  const StatCard = ({ icon: Icon, label, value, subtext, colorClass = "text-slate-500" }) => (
    <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 bg-slate-50 rounded-xl ${colorClass}`}><Icon size={18} /></div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-3xl font-black text-slate-900 tracking-tighter">{value}</span>
        <span className="text-[10px] font-medium text-slate-400 mt-2 uppercase tracking-tight">{subtext}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Breadcrumbs />

      <header className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-2xl font-bold text-[#164778]">My Performance</h1>
          <p className="text-slate-500 text-sm font-medium">
            Personal stats for <span className="text-slate-900 font-bold">{dailyData?.agentName || '---'}</span>
            <span className="mx-2 text-slate-200">|</span> 
            {dailyData?.counter || 'N/A'}
          </p>
        </div>
        <div className="flex bg-slate-100 p-1.5 rounded-2xl">
          {['daily', 'weekly', 'monthly'].map((type) => (
            <button
              key={type}
              onClick={() => setTimeRange(type)}
              className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                timeRange === type ? 'bg-white shadow-sm text-[#164778]' : 'text-slate-400'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard icon={Users} label="Total Calls" value={dailyData?.totalCalls || 0} subtext="Assigned" colorClass="text-blue-600" />
        <StatCard icon={Timer} label="Waiting" value={dailyData?.waiting || 0} subtext="In Queue" colorClass="text-orange-500" />
        <StatCard icon={CheckCircle} label="Served" value={dailyData?.served || 0} subtext="Success" colorClass="text-emerald-600" />
        <StatCard icon={Clock} label="Active" value={formatToHHMM(dailyData?.activeTime)} subtext="HH:MM" colorClass="text-indigo-600" />
        <StatCard icon={Coffee} label="Break" value={formatToHHMM(dailyData?.breakTime)} subtext="HH:MM" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-8 rounded-32px border border-slate-100 shadow-sm min-h-400px">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8">Performance Trend</h3>
          <div className="h-300px w-full">
            {!loading && chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorServed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#164778" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#164778" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F8FAFC" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 10, fontWeight: 700}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 10, fontWeight: 700}} />
                  <Tooltip />
                  <Area type="monotone" dataKey="served" stroke="#164778" strokeWidth={3} fill="url(#colorServed)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-300 font-bold uppercase text-xs animate-pulse">
                {loading ? "Syncing Trend..." : "No Activity Data Found"}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-8 rounded-32px border border-slate-100 shadow-sm">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8">Service Score</h3>
          <div className="flex items-end justify-between mb-4">
            <span className="text-5xl font-black text-slate-900 tracking-tighter">
              {dailyData?.totalCalls > 0 ? Math.round((dailyData?.served / dailyData?.totalCalls) * 100) : 0}%
            </span>
          </div>
          <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-8">
            <div className="bg-[#164778] h-full" style={{ width: dailyData?.totalCalls > 0 ? `${(dailyData?.served / dailyData?.totalCalls) * 100}%` : '0%' }} />
          </div>
          <div className="pt-6 border-t border-slate-50">
            <div className="flex justify-between items-center text-xs font-bold text-slate-500">
              <span>Avg. Service Time</span>
              <span className="text-slate-900 font-black">{dailyData?.avgServiceTime?.split('.')[0] || '00:00:00'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;