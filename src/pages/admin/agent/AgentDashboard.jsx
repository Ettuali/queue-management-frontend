import { useEffect, useState, useCallback } from "react";
import {
  Users,
  Clock,
  CheckCircle,
  Timer,
  Coffee,
  Activity, 
} from "lucide-react";
import "remixicon/fonts/remixicon.css";
import Breadcrumbs from "../../../components/Breadcrumbs";
import api from "../../../api/api";



// Helper: Truncates seconds (00:12:09.8571 -> 12m 9s)
const formatDuration = (timeStr) => {
  if (!timeStr || timeStr === "00:00:00") return "0s";
  const parts = timeStr.split(":");
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  const seconds = parts[2] ? parseInt(parts[2].split(".")[0], 10) : 0;

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
};

// Helper: Specific for the StatCards (HH:MM)
const formatToHHMM = (timeString) => {
  if (!timeString || timeString === "00:00:00") return "00:00";
  const parts = timeString.split(":");
  return parts.length >= 2
    ? `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`
    : timeString;
};

export default function AgentDashboard() {
  const [user, setUser] = useState(null);
  const [counters, setCounters] = useState([]);
  const [counterId, setCounterId] = useState("");
  const [sessionActive, setSessionActive] = useState(false);
  const [onBreak, setOnBreak] = useState(false);
  const [currentTicket, setCurrentTicket] = useState(null);
  const [waiting, setWaiting] = useState([]);
  const [loading, setLoading] = useState(false);

  const [stats, setStats] = useState({
    servedToday: 0,
    avgTime: "00:00:00",
    efficiency: "0%",
    totalCalls: 0,
    activeTime: "00:00:00",
    breakTime: "00:00:00",
  });


  // 1. FETCH DASHBOARD DATA (Now handles 'session' object)
const fetchDashboard = useCallback(async () => {
  try {
    const res = await api.get("/agent/dashboard");

    const {
      currentTicket,
      waitingTickets,
      stats: backendStats,
      session: backendSession,
    } = res.data.data;

    setCurrentTicket(currentTicket || null);
    setWaiting(waitingTickets || []);

    if (backendSession) {
      setSessionActive(true);
      setCounterId(String(backendSession.counter_id));
      setOnBreak(!!backendSession.break_start_time);
    } else {
      setSessionActive(false);
    }

    if (backendStats) {
      setStats({
        servedToday: backendStats.servedToday || 0,
        totalCalls: backendStats.totalCalls || 0,
        avgTime: backendStats.avgTime || "00:00:00",
        activeTime: backendStats.activeTime || "00:00:00",
        breakTime: backendStats.breakTime || "00:00:00",
        efficiency: backendStats.efficiency || "0%",
      });
    }
  } catch (err) {
    console.error("Dashboard sync error", err);
  }
}, []);

  // 2. SYNC SESSION STATUS (Used only on initial load)
const syncSession = useCallback(async () => {
  try {
    const res = await api.get("/agent/session/status");

    if (res.data.isActive) {
      setSessionActive(true);
      if (res.data.session?.counter_id) {
        setCounterId(String(res.data.session.counter_id));
      }
      setOnBreak(!!res.data.session.break_start_time);
    }
  } catch (err) {
    console.error("Session sync failed", err);
  }
}, []);


useEffect(() => {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    setUser(payload);
    syncSession();
  } catch (e) {
    console.error("Invalid token");
    localStorage.removeItem("token");
  }
}, [syncSession]);



useEffect(() => {
  if (!user) return;

  const fetchCounters = async () => {
    try {
      const res = await api.get("/admin/counters/agent");
      setCounters(res.data.counters || []);
    } catch (err) {
      console.error("Counter fetch failed", err);
    }
  };

  fetchCounters();
  fetchDashboard();

  const interval = setInterval(fetchDashboard, 20000);
  return () => clearInterval(interval);
}, [user, fetchDashboard]);

  const wrapAction = async (actionFn) => {
    setLoading(true);
    try {
      await actionFn();
      await fetchDashboard();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Action failed",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSession = () =>
    wrapAction(async () => {
      if (!sessionActive) {
        if (!counterId) return alert("Please select a counter first");
        await api.post("/agent/session/login", {
  counterId: Number(counterId),
});
        setSessionActive(true);
      } else {
        await api.post("/agent/session/logout");
        setSessionActive(false);
        setCounterId("");
        setOnBreak(false);
        setCurrentTicket(null);
      }
    });

  if (!user) return null;

  return (
    <div className="space-y-6">
      <Breadcrumbs />

      <header className="flex justify-between items-end px-2">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-[#164778]">
            Agent Workspace
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Logged as{" "}
            <span className="text-slate-900 font-bold">{user.name}</span>
            <span className="mx-2 text-slate-200">|</span>
            {counters.find((c) => String(c.id) === counterId)?.name ||
              "Workstation Offline"}
          </p>
        </div>
        <div className="hidden md:block">
          <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
            {new Date().toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </header>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          icon={Users}
          label="Total Calls"
          value={stats.totalCalls}
          subtext="Assigned"
          color="text-blue-600"
        />
        <StatCard
          icon={Timer}
          label="Avg Service"
          value={formatDuration(stats.avgTime)}
          subtext="service time"
          color="text-amber-600"
        />
        <StatCard
          icon={CheckCircle}
          label="Served"
          value={stats.servedToday}
          subtext="Completed"
          color="text-emerald-600"
        />
        <StatCard
          icon={Clock}
          label="Active"
          value={formatToHHMM(stats.activeTime)}
          subtext="HH:MM"
          color="text-indigo-600"
        />
        <StatCard
          icon={Coffee}
          label="Break"
          value={formatToHHMM(stats.breakTime)}
          subtext="HH:MM"
          color="text-slate-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Controls */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-32px border border-slate-100 shadow-sm">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">
              Workstation
            </h2>
            <div className="space-y-4">
              <select
                className="w-full border border-slate-100 bg-slate-50 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50 transition-all appearance-none cursor-pointer"
                value={counterId}
                onChange={(e) => setCounterId(e.target.value)}
                disabled={sessionActive}
              >
                <option value="">-- Select Workstation --</option>
                {counters.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name} ({c.branch})
                  </option>
                ))}
              </select>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() =>
                    wrapAction(() =>
                      api.post(`/agent/session/break/${onBreak ? "end" : "start"}`)
  .then(() => setOnBreak(!onBreak)),
                    )
                  }
                  disabled={!sessionActive || loading}
                  className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 border transition-all ${onBreak ? "bg-amber-50 border-amber-200 text-amber-600" : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"}`}
                >
                  <Coffee size={14} /> {onBreak ? "Resume" : "Break"}
                </button>
                <button
                  onClick={handleSession}
                  className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-sm ${sessionActive ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-[#164778] text-white shadow-blue-900/20 shadow-lg hover:bg-blue-800"}`}
                >
                  <Activity size={14} />{" "}
                  {sessionActive ? "Sign Out" : "Sign In"}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-32px border border-slate-100 shadow-sm">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">
              Queue Control
            </h2>
            <button
              onClick={() =>
                wrapAction(() =>
                  api.post("/tickets/call-next", {
  counterId: Number(counterId),
}),
                )
              }
              disabled={
                !sessionActive ||
                onBreak ||
                loading ||
                (currentTicket && currentTicket.status !== "COMPLETED")
              }
              className="group w-full py-6 rounded-24px text-xs font-black uppercase tracking-[0.15em] flex items-center justify-center gap-3 bg-[#164778] text-white hover:bg-blue-800 disabled:bg-slate-100 disabled:text-slate-400 shadow-xl shadow-blue-900/20 transition-all active:scale-[0.98]"
            >
              <i className="ri-megaphone-line text-xl group-hover:rotate-12 transition-transform"></i>
              Call Next Customer
            </button>
          </div>
        </div>

        {/* Right: Serving Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 p-12 flex items-center justify-between relative overflow-hidden min-h-280px">
            <div className="z-10">
              <div className="flex items-center gap-3">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Current Ticket
                </p>
                {currentTicket && (
                  <span className="text-[9px] px-3 py-1 rounded-full font-black bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase animate-pulse">
                    {currentTicket.status}
                  </span>
                )}
              </div>
              <p className="mt-4 text-9xl font-black tracking-tighter text-[#164778]">
                {currentTicket ? currentTicket.ticket_number : "--"}
              </p>
              <div className="mt-10 flex gap-4">
                {currentTicket?.status === "CALLED" && (
                  <button
                    onClick={() =>
                      wrapAction(() =>
                        api.post("/tickets/start-serving", {
  ticketId: currentTicket.id,
}),
                      )
                    }
                    className="px-10 py-4 bg-amber-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 shadow-lg shadow-amber-200 transition-all"
                  >
                    Start Serving
                  </button>
                )}
                {currentTicket?.status === "SERVING" && (
                  <button
                    onClick={() =>
                      wrapAction(() =>
                        api.post("/tickets/complete", {
  ticketId: currentTicket.id,
}),
                      )
                    }
                    className="px-10 py-4 bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 shadow-lg shadow-emerald-200 transition-all"
                  >
                    Complete Session
                  </button>
                )}
              </div>
            </div>
            <i className="ri-customer-service-2-fill absolute -right-8 -bottom-12 text-slate-50/80 text-[18rem] z-0"></i>
          </div>

          <div className="bg-white rounded-32px shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
              <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                Branch Queue ({waiting.length})
              </h2>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping"></div>
                <span className="text-[9px] text-blue-500 font-black uppercase tracking-widest">
                  Live Updates
                </span>
              </div>
            </div>
            <div className="divide-y divide-slate-50 max-h-450px overflow-y-auto custom-scrollbar">
              {waiting.map((t) => (
                <div
                  key={t.id}
                  className="p-8 flex justify-between items-center hover:bg-slate-50 transition-all group"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center font-black text-[#164778] shadow-sm group-hover:scale-105 transition-transform">
                      {t.ticket_number.slice(-3)}
                    </div>
                    <div>
                      <p className="font-black text-base text-slate-800 tracking-tight">
                        {t.ticket_number}
                      </p>
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">
                        {t.service_name || "Standard"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">
                      Waiting Since
                    </p>
                    <p className="text-sm font-black text-[#164778]">
                      {Math.floor(
                        (new Date() - new Date(t.created_at)) / 60000,
                      )}
                      m ago
                    </p>
                  </div>
                </div>
              ))}
              {waiting.length === 0 && (
                <div className="p-20 text-center">
                  <div className="text-slate-100 mb-4 flex justify-center">
                    <Users size={48} />
                  </div>
                  <p className="text-slate-400 text-xs font-black uppercase tracking-widest">
                    Queue is currently empty
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtext, color }) {
  return (
    <div className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-sm transition-all hover:shadow-md group">
      <div className="flex items-center gap-3 mb-5">
        <div
          className={`p-2.5 bg-slate-50 ${color} rounded-xl border border-slate-100 group-hover:scale-110 transition-transform`}
        >
          <Icon size={18} />
        </div>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
          {label}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="text-3xl font-black text-slate-900 leading-none tracking-tighter">
          {value}
        </span>
        <span className="text-[9px] font-black text-slate-400 mt-4 uppercase flex items-center gap-2 tracking-0.1em">
          <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div> {subtext}
        </span>
      </div>
    </div>
  );
}
