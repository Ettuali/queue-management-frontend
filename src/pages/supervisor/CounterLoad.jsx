import React, { useState, useEffect } from 'react';
import { Monitor, RefreshCw, BarChart3, Inbox } from 'lucide-react';
import api from "../../api/api";

// Shared Components
import { DataTable } from "../../components/DataTable";
import Breadcrumbs from "../../components/Breadcrumbs";

const CounterLoad = () => {
  const [counters, setCounters] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- PAGINATION STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

const fetchCounters = async () => {
  setLoading(true);
  try {
    const response = await api.get("/supervisor/dashboard");

    if (response.data.success) {
      setCounters(response.data.data.countersLoad || []);
    }
  } catch (err) {
    console.error("Counter Load Fetch Error:", err);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchCounters();
  }, []);

  // --- TABLE LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentData = counters.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(counters.length / itemsPerPage);

  const columns = [
    {
      label: "Counter Name",
      key: "name",
      render: (name, counter) => (
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl text-slate-400 border border-slate-100">
            <Monitor size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-700">{name}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              ID: #{counter.id}
            </p>
          </div>
        </div>
      )
    },
    {
      label: "Hardware Status",
      key: "status",
      render: (status) => (
        <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${
          status === 'ACTIVE' ? 'text-emerald-600' : 'text-slate-400'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
          {status}
        </span>
      )
    },
    {
      label: "Current Load",
      key: "waitingCount",
      align: "center",
      render: (val) => (
        <div className="inline-flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">
          <Inbox size={14} className="text-slate-400" />
          <span className="text-sm font-black text-slate-700">{val || 0}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">Waiting</span>
        </div>
      )
    },
    {
      label: "Load Status",
      key: "load_status",
      align: "right",
      render: (status) => (
        <span className={`text-[10px] font-black px-3 py-1 rounded-lg border shadow-sm tracking-widest ${
          status === 'FREE' 
            ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
            : 'bg-amber-50 text-amber-600 border-amber-100'
        }`}>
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
          <h1 className="text-2xl font-bold text-[#164778]">Counter Load</h1>
          <p className="text-slate-500 text-sm font-medium">Live hardware status and ticket distribution</p>
        </div>
        <button 
          onClick={fetchCounters}
          className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm group"
          title="Refresh Load Data"
        >
          <RefreshCw className={`${loading ? 'animate-spin' : ''} text-slate-400 group-hover:text-[#164778]`} size={20} />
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
      
      {/* Quick Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Available Counters</p>
          <p className="text-2xl font-black text-emerald-700">
            {counters.filter(c => c.load_status === 'FREE').length}
          </p>
        </div>
        <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100">
          <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Busy Counters</p>
          <p className="text-2xl font-black text-amber-700">
            {counters.filter(c => c.load_status !== 'FREE').length}
          </p>
        </div>
        <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
          <p className="text-[10px] font-black text-[#164778] uppercase tracking-widest mb-1">Total System Load</p>
          <p className="text-2xl font-black text-[#164778]">
            {counters.reduce((acc, curr) => acc + (curr.waitingCount || 0), 0)} <span className="text-xs font-bold uppercase">Tickets</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CounterLoad;