import {
  LayoutDashboard,
  ShieldAlert,
  FileText,
  Activity,
  BarChart3,
  Settings,
  Shield,
  ChevronRight,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menu = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    name: "Alerts",
    icon: ShieldAlert,
    path: "/alerts",
  },
  {
    name: "Security Logs",
    icon: FileText,
    path: "/logs",
  },
  {
    name: "Threat Intelligence",
    icon: Shield,
    path: "/threat-intelligence",
  },
  {
    name: "Analytics",
    icon: BarChart3,
    path: "/analytics",
  },
  {
    name: "Settings",
    icon: Settings,
    path: "/settings",
  },
];

export default function Sidebar() {
  return (
    <aside className="w-72 min-h-screen bg-[#030712] border-r border-slate-800 flex flex-col">

      {/* Logo */}
      <div className="px-8 pt-8 pb-6 border-b border-slate-800">

        <div className="flex items-center gap-4">

          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">

            <Shield
              className="text-white"
              size={28}
            />

          </div>


          <div>

            <h1 className="text-2xl font-bold tracking-wide text-white">
              ShieldOps
            </h1>

            <p className="text-slate-400 text-sm">
              AI Threat Intelligence
            </p>

          </div>

        </div>

      </div>


      {/* Navigation */}

      <div className="flex-1 px-5 py-8">

        <p className="text-xs uppercase tracking-[0.3em] text-slate-500 px-4 mb-5">
          Navigation
        </p>


        <div className="space-y-2">

          {menu.map((item) => {

            const Icon = item.icon;

            return (

              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-2xl px-4 py-4 transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-600/20"
                      : "text-slate-400 hover:bg-slate-900 hover:text-white"
                  }`
                }
              >

                <div className="flex items-center gap-4">

                  <Icon size={21} />

                  <span className="font-medium">
                    {item.name}
                  </span>

                </div>


                <ChevronRight
                  size={18}
                  className="opacity-0 group-hover:opacity-100 transition"
                />

              </NavLink>

            );
          })}

        </div>

      </div>


      {/* Footer */}

      <div className="p-6 border-t border-slate-800">

        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5">

          <div className="flex items-center gap-3">

            <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />


            <div>

              <p className="text-emerald-400 font-semibold">
                SOC Operational
              </p>

              <p className="text-slate-400 text-sm">
                Backend Connected
              </p>

            </div>

          </div>


          <div className="mt-5 border-t border-slate-700 pt-4">

            <div className="flex justify-between text-sm">

              <span className="text-slate-500">
                Version
              </span>

              <span className="text-white">
                v2.0
              </span>

            </div>

          </div>


        </div>

      </div>


    </aside>
  );
}