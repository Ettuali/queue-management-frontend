import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, FileText, ClipboardList, BarChart2, 
  PieChart, Ticket, TrendingUp, Settings, 
  MapPin, Building2, Monitor, Users, 
  LogOut, Menu, X, Pin, PinOff, Layers
} from "lucide-react";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const isExpanded = isPinned || isHovered;

  const navItems = [
    { 
      section: "Management", 
      items: [
        { name: "Users", path: "/admin/users", icon: Users },
        { name: "Branches", path: "/admin/branches", icon: MapPin },
        { name: "Services", path: "/admin/services", icon: Layers },
        { name: "Counters", path: "/admin/counters", icon: Monitor },
      ]
    },
    { 
      section: "Analytics", 
      items: [
        { name: "Agent Report", path: "/admin/reports/agent", icon: FileText },
        { name: "Wait Trends", path: "/admin/reports/wait-trend", icon: TrendingUp },
       
      ]
    },
    // { 
    //   section: "System", 
    //   items: [
    //     { name: "Settings", path: "/admin/setup/settings", icon: Settings },
    //     { name: "Organization", path: "/admin/setup/organizations", icon: Building2 },
    //   ]
    // }
  ];

  const handleLogout = () => { localStorage.clear(); navigate("/login"); };

  return (
    <div className="flex h-screen bg-slate-50/50 text-slate-900">
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .sidebar-transition { transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
      `}</style>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#164778] rounded-lg flex items-center justify-center text-white font-bold">Q</div>
          <span className="font-bold text-[#164778] tracking-tight">QueueMaster</span>
        </div>
        <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="p-2 text-slate-600">
          {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed inset-y-0 left-0 z-50 bg-white border-r border-gray-100 flex flex-col sidebar-transition lg:relative lg:translate-x-0 
          ${isMobileOpen ? "translate-x-0 w-72" : "-translate-x-full lg:translate-x-0"} 
          ${isExpanded ? "w-72" : "w-20"}`}
      >
        {/* Logo Section */}
        <div className="p-6 flex items-center justify-between overflow-hidden min-h-[90px]">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-[#164778] rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-100">Q</div>
            {isExpanded && (
              <span className="text-xl font-bold text-[#164778] tracking-tight whitespace-nowrap">
                Queue<span className="text-[#1F8C69]">Logic</span>
              </span>
            )}
          </div>
          {isExpanded && (
            <button 
              onClick={() => setIsPinned(!isPinned)} 
              className={`p-1.5 rounded-lg hidden lg:block transition-colors ${isPinned ? "text-[#1F8C69] bg-emerald-50" : "text-slate-300 hover:bg-slate-50"}`}
            >
              {isPinned ? <Pin size={16} fill="currentColor" /> : <PinOff size={16} />}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-8 overflow-y-auto overflow-x-hidden custom-scrollbar pt-4">
          <button 
            onClick={() => navigate("/admin/dashboard")} 
            className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl text-sm font-bold transition-all 
              ${location.pathname === "/admin/dashboard" 
                ? "bg-[#164778] text-white shadow-lg shadow-blue-900/20" 
                : "text-slate-500 hover:bg-slate-50"}`}
          >
            <LayoutDashboard size={22} />
            {isExpanded && <span>Dashboard</span>}
          </button>

          {navItems.map((group) => (
            <div key={group.section}>
              {isExpanded ? (
                <h3 className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
                  {group.section}
                </h3>
              ) : (
                <div className="h-px bg-slate-100 mx-2 mb-6" />
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <button 
                      key={item.name} 
                      onClick={() => { navigate(item.path); setIsMobileOpen(false); }} 
                      className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl text-sm font-semibold transition-all 
                        ${isActive ? "bg-emerald-50 text-[#1F8C69]" : "text-slate-500 hover:bg-slate-50"}`}
                    >
                      <item.icon size={22} className={isActive ? "text-[#1F8C69]" : ""} />
                      {isExpanded && <span className="truncate">{item.name}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-50">
          <button 
            onClick={handleLogout} 
            className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl text-sm font-bold text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors ${!isExpanded && "justify-center"}`}
          >
            <LogOut size={22} />
            {isExpanded && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto p-4 lg:p-4 mt-16 lg:mt-0">
        <div className="max-w-1600px mx-auto">
          <Outlet />
        </div>
      </main>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </div>
  );
}