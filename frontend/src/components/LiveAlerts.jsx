import {
  AlertTriangle,
  Clock,
  ShieldAlert,
} from "lucide-react";

export default function LiveAlerts({ alerts = [] }) {
  return (
    <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 h-[420px] flex flex-col">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-white text-xl font-bold">
            Live Threat Feed
          </h2>

          <p className="text-slate-400 text-sm mt-1">
            Incoming security incidents
          </p>
        </div>

        <div className="flex items-center gap-2 bg-red-500/10 px-3 py-1 rounded-full">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>

          <span className="text-red-400 text-xs font-semibold">
            LIVE
          </span>
        </div>
      </div>


      {/* Scroll Area */}
      <div className="overflow-y-auto pr-2 space-y-4 scrollbar-thin scrollbar-thumb-slate-700">

        {alerts.length === 0 && (
          <div className="text-slate-500 text-center py-10">
            No active threats
          </div>
        )}


        {alerts.map((alert) => (

          <div
key={alert.id}
onClick={() => navigate(`/alerts/${alert.id}`)}
className="
bg-red-500/10
border
border-red-500/20
rounded-xl
p-4
mb-3
cursor-pointer
hover:bg-red-500/20
transition
"
>

            <div className="flex gap-3">

              <div className="mt-1">
                <AlertTriangle
                  size={18}
                  className="text-orange-400"
                />
              </div>


              <div className="flex-1">

                <div className="flex justify-between gap-3">

                  <h3 className="text-white font-semibold text-sm">
                    {alert.title}
                  </h3>


                  <span
                    className={`
                    text-xs px-3 py-1 rounded-full font-semibold
                    ${
                      alert.severity === "critical"
                      ? "bg-red-500/20 text-red-400"
                      :
                      alert.severity === "high"
                      ? "bg-orange-500/20 text-orange-400"
                      :
                      alert.severity === "medium"
                      ? "bg-yellow-500/20 text-yellow-400"
                      :
                      "bg-green-500/20 text-green-400"
                    }
                    `}
                  >
                    {alert.severity?.toUpperCase()}
                  </span>

                </div>


                <p className="text-slate-400 text-sm mt-2 line-clamp-2">
                  {alert.description}
                </p>


                <div className="flex items-center gap-3 mt-3">

                  <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-300">
                    Risk {alert.risk_score}
                  </span>


                  <span className="text-xs bg-cyan-500/10 text-cyan-400 px-2 py-1 rounded">
                    {alert.status?.toUpperCase()}
                  </span>

                </div>


                <div className="flex items-center gap-2 text-xs text-slate-500 mt-4">

                  <ShieldAlert size={14}/>

                  <span>
                    Log #{alert.security_log_id}
                  </span>


                  <Clock size={14} className="ml-2"/>

                  <span>
                    {new Date(alert.detected_at).toLocaleString()}
                  </span>

                </div>


              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}