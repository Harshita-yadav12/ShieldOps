import {
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";

export default function DashboardCard({
  title,
  value,
  icon: Icon,
  color = "#3B82F6",
  subtitle = "Updated just now",
  trend = "+12%",
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] transition-all duration-300 hover:border-cyan-500/40 hover:shadow-[0_0_40px_rgba(34,211,238,0.08)]">

      {/* Accent Line */}
      <div
        className="absolute left-0 top-0 h-full w-1"
        style={{ backgroundColor: color }}
      />

      {/* Glow */}
      <div
        className="absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-10 blur-3xl"
        style={{ background: color }}
      />

      <div className="relative p-6">

        {/* Header */}
        <div className="flex items-start justify-between">

          <div
            className="flex h-14 w-14 items-center justify-center rounded-xl"
            style={{
              background: `${color}20`,
              border: `1px solid ${color}40`,
            }}
          >
            <Icon
              size={28}
              style={{ color }}
            />
          </div>

          <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1">

            <TrendingUp
              size={14}
              className="text-emerald-400"
            />

            <span className="text-xs font-semibold text-emerald-400">
              {trend}
            </span>

          </div>

        </div>

        {/* Title */}
        <div className="mt-7">

          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">
            {title}
          </p>

          <div className="mt-3 flex items-end gap-3">

            <h2 className="text-5xl font-bold text-white tracking-tight">
              {value}
            </h2>

            <ArrowUpRight
              size={22}
              className="mb-2 text-emerald-400"
            />

          </div>

        </div>

        {/* Divider */}
        <div className="my-6 h-px bg-slate-800" />

        {/* Footer */}
        <div className="flex items-center justify-between">

          <div>

            <p className="text-xs uppercase tracking-widest text-slate-500">
              STATUS
            </p>

            <p className="mt-1 text-sm font-medium text-emerald-400">
              Live Monitoring
            </p>

          </div>

          <div className="text-right">

            <p className="text-xs uppercase tracking-widest text-slate-500">
              LAST UPDATE
            </p>

            <p className="mt-1 text-sm text-slate-300">
              {subtitle}
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}