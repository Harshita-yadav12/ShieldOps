import {
  Bell,
  Search,
  RefreshCw,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

export default function Header() {
  return (
    <header className="flex items-center justify-between mb-8">

      {/* Left */}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Security Operations Center
        </h1>

        <div className="flex items-center gap-6 mt-3 text-sm">

          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-emerald-400 font-medium">
              SOC Operational
            </span>
          </div>

          <div className="text-slate-500">
            Threat Level:
            <span className="text-orange-400 font-semibold ml-2">
              Elevated
            </span>
          </div>

          <div className="text-slate-500">
            Environment:
            <span className="text-white ml-2">
              Production
            </span>
          </div>

        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-4">

        {/* Search */}
        <div className="relative">

          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="text"
            placeholder="Search..."
            className="w-64 bg-[#111827] border border-slate-700 rounded-xl pl-11 pr-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-cyan-500 transition"
          />

        </div>

        {/* Refresh */}
        <button className="w-11 h-11 rounded-xl bg-[#111827] border border-slate-700 hover:border-cyan-500 flex items-center justify-center transition">

          <RefreshCw
            size={18}
            className="text-slate-300"
          />

        </button>

        {/* Notifications */}
        <button className="relative w-11 h-11 rounded-xl bg-[#111827] border border-slate-700 hover:border-cyan-500 flex items-center justify-center transition">

          <Bell
            size={18}
            className="text-slate-300"
          />

          <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-red-500"></span>

        </button>

        {/* User */}
        <button className="flex items-center gap-3 bg-[#111827] border border-slate-700 rounded-xl px-3 py-2 hover:border-cyan-500 transition">

          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white">
            H
          </div>

          <div className="text-left hidden lg:block">

            <p className="text-white text-sm font-semibold">
              Harshita
            </p>

            <p className="text-slate-500 text-xs">
              Security Analyst
            </p>

          </div>

          <ChevronDown
            size={16}
            className="text-slate-500"
          />

        </button>

      </div>

    </header>
  );
}