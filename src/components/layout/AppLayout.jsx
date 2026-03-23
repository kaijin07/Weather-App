import { Outlet, NavLink } from "react-router-dom";
import { CloudRain, Activity } from "lucide-react";

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row relative overflow-hidden">
      {/* Background colorful blobs for glassmorphism */}
      <div className="absolute top-[-10%] left-[-10%] w-160 h-160 bg-indigo-600 rounded-full mix-blend-screen filter blur-[150px] opacity-30 animate-blob pointer-events-none"></div>
      <div className="absolute top-[20%] right-[-10%] w-140 h-140 bg-rose-600 rounded-full mix-blend-screen filter blur-[150px] opacity-30 animate-blob animation-delay-2000 pointer-events-none"></div>
      <div className="absolute bottom-[-20%] left-[20%] w-180 h-180 bg-emerald-600 rounded-full mix-blend-screen filter blur-[150px] opacity-20 animate-blob animation-delay-4000 pointer-events-none"></div>

      <aside className="w-full md:w-64 bg-slate-900/40 backdrop-blur-3xl border-b md:border-b-0 md:border-r border-white/10 text-slate-100 shrink-0 relative z-10 shadow-2xl">
        <div className="p-6">
          <div className="flex items-center gap-3 text-xl font-bold text-white mb-8">
            <CloudRain className="w-8 h-8 text-blue-400" />
            Weather Insights
          </div>
          <nav className="flex md:flex-col gap-2 overflow-x-auto pb-4 md:pb-0">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-blue-600 text-white font-medium"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                }`
              }
            >
              <CloudRain className="w-5 h-5" />
              Current & Forecast
            </NavLink>
            <NavLink
              to="/historical"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-blue-600 text-white font-medium"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                }`
              }
            >
              <Activity className="w-5 h-5" />
              Historical Trends
            </NavLink>
          </nav>
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden overflow-y-auto relative z-10">
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
