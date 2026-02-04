import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import 'remixicon/fonts/remixicon.css';
import api from "../../api/api";

export default function CustomerKiosk() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [issuedTicket, setIssuedTicket] = useState(null);
  const [waitingCount, setWaitingCount] = useState(0);
  const [user, setUser] = useState(null);


  // Mapping styles to priority levels instead of specific service IDs
  const priorityStyles = {
    1: { icon: "ri-customer-service-2-line", color: "bg-slate-800", label: "Standard" },
    2: { icon: "ri-exchange-funds-line", color: "bg-indigo-700", label: "Priority" },
    3: { icon: "ri-vip-diamond-line", color: "bg-slate-900", label: "Premium" }
  };

useEffect(() => {
  const token = localStorage.getItem("token");
  if (!token) {
    navigate("/login");
    return;
  }

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    setUser(payload);
  } catch {
    navigate("/login");
  }
}, [navigate]);

const fetchServices = async () => {
  try {
    const res = await api.get("/admin/services");
    const activeServices = (res.data.services || []).filter(
      (s) => s.status === "active"
    );
    setServices(activeServices);
  } catch (err) {
    toast.error("Failed to load services");
  }
};

const fetchQueueStatus = async () => {
  try {
    const res = await api.get("/tickets/waiting-count");
    setWaitingCount(res.data.count || 0);
  } catch (err) {
    console.error("Queue error", err);
  }
};

  useEffect(() => {
    if (!user) return;
    fetchServices();
    fetchQueueStatus();
    const interval = setInterval(fetchQueueStatus, 30000); // 30s refresh is enough
    return () => clearInterval(interval);
  }, [user]);

const takeTicket = async (serviceId) => {
  setLoading(true);
  try {
    const res = await api.post("/tickets/create", { serviceId });

    if (res.data.success) {
      const selectedService = services.find((s) => s.id === serviceId);
      setIssuedTicket({
        number: res.data.ticketNumber,
        service: selectedService?.name || "General Inquiry",
        waitTime: res.data.estimatedWait,
      });
      toast.success("Ticket Issued!");
      fetchQueueStatus();
    }
  } catch (err) {
    toast.error(err.response?.data?.error || "System Error");
  } finally {
    setLoading(false);
  }
};


  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 font-sans flex flex-col overflow-x-hidden">
      <Toaster position="top-center" />

      {/* --- HEADER --- */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center h-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-slate-900 flex items-center justify-center rounded-lg shadow-lg">
            <i className="ri-rfid-line text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight uppercase leading-none">
              Omni<span className="text-indigo-600">Queue</span>
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
              Branch: {user.branchName || "Main Terminal"}
            </p>
          </div>
        </div>

        <div className="text-right border-l border-slate-200 pl-6">
          <span className="block text-2xl font-black text-slate-900 leading-none">{waitingCount}</span>
          <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest">In Queue</span>
        </div>
      </header>

      {/* --- MAIN AREA --- */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 md:p-10 w-full max-w-7xl mx-auto">
        {!issuedTicket ? (
          <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-12 text-center">
              <h2 className="text-3xl md:text-4xl font-light tracking-tight text-slate-800">
                Please Select a <span className="font-bold text-[#164778]">Service</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
              {services.map(service => {
                const style = priorityStyles[service.priority_level] || priorityStyles[1];
                return (
                  <button
                    key={service.id}
                    onClick={() => takeTicket(service.id)}
                    disabled={loading}
                    className="group bg-white border border-slate-200 p-8 flex flex-col transition-all hover:border-[#164778] hover:shadow-2xl active:scale-95 text-left relative overflow-hidden"
                  >
                    <div className={`${style.color} w-12 h-12 mb-6 flex items-center justify-center text-white text-2xl rounded-lg shadow-inner`}>
                      <i className={style.icon}></i>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight mb-2">{service.name}</h3>
                    
                    {/* Dynamic Wait Time Calculation */}
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-auto">
                      Estimated Wait: <span className="text-[#1F8C69]">~{waitingCount * service.estimated_time} Mins</span>
                    </p>
                    
                    <div className="absolute top-0 right-0 p-2 opacity-5">
                        <i className={`${style.icon} text-6xl`}></i>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* --- TICKET DISPLAY --- */
          <div className="w-full max-w-sm animate-in zoom-in-95 duration-300">
            <div className="bg-white border border-slate-200 shadow-2xl relative rounded-t-xl overflow-hidden">
              <div className="h-2 bg-[#164778] w-full"></div>
              
              <div className="p-10 text-center">
                <div className="inline-flex items-center gap-2 mb-8 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold uppercase tracking-widest rounded-full">
                  <i className="ri-checkbox-circle-fill"></i> Position Secured
                </div>

                <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px] mb-4">Ticket Number</p>
                
                <h1 className="text-4xl md:text-4xl font-black text-[#164778] tracking-tighter leading-none mb-6">
                  {issuedTicket.number}
                </h1>

                <div className="flex items-center gap-2 my-8 opacity-20">
                  <div className="h-1px flex-1 border-t border-dashed border-slate-900"></div>
                  <i className="ri-scissors-2-line text-slate-900"></i>
                  <div className="h-1px flex-1 border-t border-dashed border-slate-900"></div>
                </div>

                <div className="space-y-2">
                  <p className="text-[#164778] font-bold uppercase text-sm tracking-widest">{issuedTicket.service}</p>
                  <p className="text-slate-400 text-[10px] uppercase tracking-widest">
                    {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • Est. Wait: {issuedTicket.waitTime || (waitingCount * 5)}m
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setIssuedTicket(null)}
                className="w-full bg-slate-900 text-white py-6 font-bold text-xs tracking-[0.3em] hover:bg-[#164778] transition-colors uppercase"
              >
                Finished
              </button>
            </div>
          </div>
        )}
      </main>

      {/* --- FOOTER --- */}
      <footer className="bg-slate-900 px-8 py-4 flex justify-between items-center text-slate-500">
        <p className="text-[9px] font-bold uppercase tracking-widest">
          {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} • {user.locationName} Terminal
        </p>
        <button onClick={() => navigate("/login")} className="hover:text-white transition-colors">
          <i className="ri-logout-box-r-line text-lg"></i>
        </button>
      </footer>
    </div>
  );
}