import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  Users,
  Monitor,
  ShieldCheck,
  LogOut,
  Menu,
  Pin,
  PinOff,
  Activity,
  FileBarChart,
  X,
  ChevronRight,
} from "lucide-react";

export default function SupervisorLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  // States
  const [isPinned, setIsPinned] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isExpanded = isPinned || isHovered;

  // Sync scroll lock for mobile drawer
  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "auto";
  }, [isMobileOpen]);

  const navItems = [
    {
      section: "Live Monitoring",
      items: [
        {
          name: "Live Dashboard",
          path: "/supervisor/dashboard",
          icon: Activity,
        },
        { name: "Agent Status", path: "/supervisor/agents", icon: Users },
      ],
    },
    {
      section: "Operations",
      items: [
        { name: "Counter Load", path: "/supervisor/counters", icon: Monitor },
        {
          name: "Branch Reports",
          path: "/supervisor/reports",
          icon: FileBarChart,
        },
      ],
    },
  ];

  const handleNav = (path) => {
    navigate(path);
    setIsMobileOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-[#164778]/20 backdrop-blur-md z-[60] lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          fixed inset-0 z-[70] bg-white border-r border-slate-100 flex flex-col
          transition-all duration-300 ease-in-out
          ${isMobileOpen ? "translate-x-0 w-full" : "-translate-x-full w-full"}
          lg:relative lg:inset-y-0 lg:translate-x-0
          ${isExpanded ? "lg:w-72" : "lg:w-24"}
        `}
      >
        {/* Logo Section */}
        <div className="p-8 flex items-center justify-between min-h-[120px]">
          <div className="flex items-center gap-4 shrink-0">
            <div className="w-12 h-12 bg-[#164778] rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-xl shadow-blue-900/20">
              <ShieldCheck size={24} strokeWidth={2.5} />
            </div>
            {(isExpanded || isMobileOpen) && (
              <div className="flex flex-col">
                <span className="text-xl font-black text-[#164778] tracking-tighter leading-none">
                  Super<span className="text-blue-400">Visor</span>
                </span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">
                  Control Room
                </span>
              </div>
            )}
          </div>

          {isExpanded && (
            <button
              onClick={() => setIsPinned(!isPinned)}
              className="hidden lg:block text-slate-300 hover:text-[#164778] transition-colors"
            >
              {isPinned ? (
                <Pin size={18} fill="currentColor" />
              ) : (
                <PinOff size={18} />
              )}
            </button>
          )}

          <button
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden text-slate-400"
          >
            <X size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-8 overflow-y-auto custom-scrollbar pt-4">
          {navItems.map((group) => (
            <div key={group.section}>
              {isExpanded || isMobileOpen ? (
                <h3 className="px-4 text-[10px] font-black text-slate-300 uppercase tracking-[0.25em] mb-4">
                  {group.section}
                </h3>
              ) : (
                <div className="h-px bg-slate-100 mx-4 mb-6" />
              )}

              <div className="space-y-2">
                {group.items.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => handleNav(item.path)}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all group ${
                      isActive(item.path)
                        ? "bg-[#164778] text-white shadow-lg shadow-blue-900/20"
                        : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <item.icon
                      size={20}
                      className={
                        isActive(item.path)
                          ? "text-blue-300"
                          : "text-slate-400 group-hover:text-[#164778]"
                      }
                    />
                    {(isExpanded || isMobileOpen) && (
                      <span className="flex-1 text-left whitespace-nowrap">
                        {item.name}
                      </span>
                    )}
                    {(isExpanded || isMobileOpen) && isActive(item.path) && (
                      <ChevronRight size={14} className="text-blue-300" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* User / Footer */}
        <div className="p-6 border-t border-slate-50">
          <button
            onClick={() => handleNav("/login")}
            className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-sm font-black uppercase tracking-widest transition-all ${
              isExpanded || isMobileOpen
                ? "text-slate-400 hover:text-red-600 hover:bg-red-50"
                : "justify-center text-slate-400 hover:text-red-600"
            }`}
          >
            <LogOut size={20} />
            {(isExpanded || isMobileOpen) && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden flex flex-col min-w-0 relative">
        {/* Mobile Header */}
        <div className="lg:hidden h-20 px-6 bg-white border-b border-slate-100 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="p-3 bg-slate-50 rounded-xl text-[#164778]"
            >
              <Menu size={24} />
            </button>
            <span className="font-black text-[#164778] uppercase tracking-widest text-sm">
              Supervisor POV
            </span>
          </div>
          <div className="w-10 h-10 shadow-sm" />
        </div>

        {/* Main Content Rounded Container (Admin Style) */}
        <div className="flex-1 overflow-auto relative custom-scrollbar">
          <div className="p-4 lg:p-4 max-w-1600px mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
