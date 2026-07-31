import { useEffect, useMemo, useState } from "react";

import {
  Activity,
  AlertTriangle,
  Search,
  Shield,
  Database,
  Upload,
  Clock,
  Globe,
  FileText,
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import Header from "../layouts/Header";
import { useNavigate } from "react-router-dom";

import {
  getLogs,
  uploadLogs,
  getAllAlerts,
} from "../api/dashboard";

export default function Logs() {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [eventType, setEventType] = useState("");
  const [action, setAction] = useState("");
  const [sourceIP, setSourceIP] = useState("");
  const [selectedLog, setSelectedLog] = useState(null);
  const [relatedAlerts, setRelatedAlerts] = useState([]);


useEffect(() => {

  loadLogs();

}, []);




async function loadRelatedAlerts(log){

  try {

    const alerts = await getAllAlerts();


    const matched = alerts.filter(
      alert =>
        alert.security_log_id === log.id ||
        alert.source_ip === log.source_ip
    );


    setRelatedAlerts(matched);


  } catch(error){

    console.error(
      "Failed loading related alerts",
      error
    );

    setRelatedAlerts([]);

  }

}

  async function loadLogs(filters = {}) {
    try {
      setLoading(true);

      const response = await getLogs({
        page: 1,
        page_size: 50,
        search,
        event_type: eventType,
        action,
        source_ip: sourceIP,
        ...filters,
      });

      setLogs(response.items || []);
    } catch (error) {
      console.error("Failed loading logs", error);
    } finally {
      setLoading(false);
    }
  }

  const stats = useMemo(
    () => ({
      total: logs.length,

      suspicious: logs.filter(
        (log) => log.action === "blocked" || log.action === "failed"
      ).length,

      uniqueIPs: new Set(logs.map((log) => log.source_ip)).size,

      events: new Set(logs.map((log) => log.event_type)).size,
    }),
    [logs]
  );

  return (
    <div className="flex min-h-screen bg-[#020617] text-white">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <Header />

        {/* PAGE HEADER */}
        <div className="mt-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold">Security Log Explorer</h1>
              <p className="text-slate-400 mt-2">
                Real-time analysis of security events and system activity.
              </p>
            </div>

            <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400 font-semibold">
                LIVE MONITORING
              </span>
            </div>
          </div>
        </div>

        {/* =========================
            LOG STATISTICS
        ========================= */}
        <div className="grid md:grid-cols-4 gap-6 mt-8">
          {[
            ["Total Events", stats.total, Database],
            ["Suspicious Events", stats.suspicious, AlertTriangle],
            ["Unique IP Sources", stats.uniqueIPs, Globe],
            ["Event Types", stats.events, Activity],
          ].map(([title, value, Icon]) => (
            <div
              key={title}
              className="bg-[#111827] border border-slate-800 rounded-3xl p-6 hover:border-cyan-500/40 transition"
            >
              <div className="flex justify-between">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center">
                  <Icon size={24} className="text-cyan-400" />
                </div>
              </div>

              <p className="text-slate-400 mt-5">{title}</p>

              <h2 className="text-4xl font-bold mt-2">{value}</h2>
            </div>
          ))}
        </div>

        {/* =========================
            SEARCH COMMAND CENTER
        ========================= */}
        <div className="mt-8 bg-[#111827] border border-slate-800 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Search className="text-cyan-400" />
            <h2 className="text-xl font-bold">Log Search Command Center</h2>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-2 flex items-center bg-[#020617] border border-slate-700 rounded-xl px-4">
              <Search size={18} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  loadLogs({ search: e.target.value });
                }}
                placeholder="Search IP, username, event, raw log..."
                className="bg-transparent outline-none p-3 w-full text-white"
              />
            </div>

            <select
              value={eventType}
              onChange={(e) => {
                setEventType(e.target.value);
                loadLogs({ event_type: e.target.value });
              }}
              className="bg-[#020617] border border-slate-700 rounded-xl px-4 text-white"
            >
              <option value="">All Events</option>
              <option value="login">Login</option>
              <option value="network">Network</option>
              <option value="malware">Malware</option>
            </select>

            <select
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                loadLogs({ action: e.target.value });
              }}
              className="bg-[#020617] border border-slate-700 rounded-xl px-4 text-white"
            >
              <option value="">All Actions</option>
              <option value="allowed">Allowed</option>
              <option value="blocked">Blocked</option>
              <option value="failed">Failed</option>
            </select>

            <div className="md:col-span-4 flex items-center bg-[#020617] border border-slate-700 rounded-xl px-4">
              <Globe size={18} className="text-slate-400" />
              <input
                value={sourceIP}
                onChange={(e) => {
                  setSourceIP(e.target.value);
                  loadLogs({ source_ip: e.target.value });
                }}
                placeholder="Filter by source IP..."
                className="bg-transparent outline-none p-3 w-full text-white"
              />
            </div>
          </div>
        </div>

        {/* =========================
            LOG EXPLORER CONTENT
        ========================= */}
        <section className="mt-8 grid xl:grid-cols-3 gap-6">
          {/* =========================
              LOG FEED
          ========================= */}
          <div className="xl:col-span-2 bg-[#111827] border border-slate-800 rounded-3xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold">Live Security Events</h2>
                <p className="text-slate-400 text-sm mt-1">
                  Incoming system activity stream
                </p>
              </div>

              <div className="flex items-center gap-2 text-cyan-400">
                <Activity size={18} />
                <span className="text-sm font-semibold">STREAMING</span>
              </div>
            </div>

            {loading ? (
              <div className="text-slate-400">Loading logs...</div>
            ) : logs.length === 0 ? (
              <div className="text-center py-20">
                <FileText size={45} className="mx-auto text-slate-500" />
                <p className="text-slate-400 mt-4">No security logs found</p>
              </div>
            ) : (
              <div className="space-y-5 max-h-[700px] overflow-y-auto">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    onClick={() => {

setSelectedLog(log);

loadRelatedAlerts(log);

}}
                    className="bg-[#020617] border border-slate-800 rounded-3xl p-5 cursor-pointer hover:border-cyan-500/50 hover:-translate-y-1 transition"
                  >
                    <div className="flex justify-between">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                          <Shield className="text-cyan-400" />
                        </div>

                        <div>
                          <h3 className="text-white font-bold text-lg">
                            {log.event_type}
                          </h3>
                          <p className="text-slate-400 text-sm mt-1">
                            {log.raw_log}
                          </p>
                        </div>
                      </div>

                     {(() => {

let severity = "LOW";

let styles =
"bg-emerald-500/10 text-emerald-400 border-emerald-500/20";


if (
  log.action === "blocked" ||
  log.event_type?.includes("malware")
) {

severity = "CRITICAL";

styles =
"bg-red-500/10 text-red-400 border-red-500/20";

}

else if (
  log.action === "failed"
) {

severity = "HIGH";

styles =
"bg-orange-500/10 text-orange-400 border-orange-500/20";

}


return (

<span
className={`
px-3
py-1
rounded-full
text-xs
font-bold
border
h-fit
${styles}
`}
>

{severity}

</span>

)

})()}
                    </div>

                    <div className="grid md:grid-cols-4 gap-4 mt-5">
                      <div className="bg-[#111827] rounded-xl p-3">
                        <p className="text-xs text-slate-500">Source IP</p>
                        <p className="text-white mt-2">
                          {log.source_ip || "Unknown"}
                        </p>
                      </div>

                      <div className="bg-[#111827] rounded-xl p-3">
                        <p className="text-xs text-slate-500">Username</p>
                        <p className="text-white mt-2">
                          {log.username || "Unknown"}
                        </p>
                      </div>

                      <div className="bg-[#111827] rounded-xl p-3">
                        <p className="text-xs text-slate-500">Action</p>
                        <p className="text-white mt-2">{log.action}</p>
                      </div>

                      <div className="bg-[#111827] rounded-xl p-3">
                        <p className="text-xs text-slate-500">Time</p>
                        <p className="text-white text-sm mt-2">
                          {new Date(log.occurred_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* =========================
              INVESTIGATION PANEL
          ========================= */}
          <aside className="bg-[#111827] border border-slate-800 rounded-3xl p-6 h-fit sticky top-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                <Database className="text-purple-400" />
              </div>

              <div>
                <h2 className="text-xl font-bold">Log Investigation</h2>
                <p className="text-slate-400 text-sm">Event analysis</p>
              </div>
            </div>

            {selectedLog ? (
              <div className="mt-6 space-y-5">
                <h3 className="text-white text-xl font-bold">
                  {selectedLog.event_type}
                </h3>

                <div className="bg-[#020617] rounded-2xl p-4 space-y-3">
                  <p className="text-slate-300">
                    Log ID:
                    <span className="text-white ml-2">#{selectedLog.id}</span>
                  </p>

                  <p className="text-slate-300">
                    Source:
                    <span className="text-white ml-2">
                      {selectedLog.source_ip}
                    </span>
                  </p>

                  <p className="text-slate-300">
                    Username:
                    <span className="text-white ml-2">
                      {selectedLog.username || "Unknown"}
                    </span>
                  </p>

                  <p className="text-slate-300">
                    Action:
                    <span className="text-white ml-2">
                      {selectedLog.action}
                    </span>
                  </p>
                </div>

                <div>
                  <p className="text-slate-500 text-xs uppercase mb-2">
                    Raw Event
                  </p>
                  <div className="bg-black/40 rounded-xl p-4 text-sm text-slate-300">
                    {selectedLog.raw_log}
                  </div>
                  {/* RELATED ALERTS */}

{/* RELATED ALERTS */}

<div className="mt-6">

<h3 className="
text-sm
uppercase
tracking-wider
text-slate-400
mb-3
">
Related Security Alerts
</h3>

{relatedAlerts.length === 0 ? (

<div className="
bg-slate-900
border
border-slate-800
rounded-xl
p-4
text-slate-400
">
No related alerts found
</div>

) : (

relatedAlerts.map((alert)=>(

<div
key={alert.id}
className="
bg-red-500/10
border
border-red-500/20
rounded-xl
p-4
mb-3
"
>

<div className="
flex
justify-between
">

<span className="
font-bold
text-red-400
">
Alert #{alert.id}
</span>

<span className="
text-xs
uppercase
">
{alert.severity}
</span>

</div>

<p className="
text-slate-300
mt-2
">
{alert.title || "Security threat detected"}
</p>

<p className="
text-sm
text-slate-400
mt-2
">
Status: {alert.status}
</p>

</div>

))

)}

</div>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center">
                <Clock size={45} className="mx-auto text-slate-600" />
                <p className="text-slate-500 mt-4">
                  Select a log to investigate
                </p>
              </div>
            )}
          </aside>
        </section>

        {/* =========================
            BULK LOG UPLOAD CENTER
        ========================= */}
        <section className="mt-8 mb-8 bg-[#111827] border border-slate-800 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Upload className="text-cyan-400" />
            </div>

            <div>
              <h2 className="text-2xl font-bold">Bulk Log Upload</h2>
              <p className="text-slate-400 text-sm">
                Import CSV or JSON security events
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="border-2 border-dashed border-slate-700 rounded-3xl p-10 text-center hover:border-cyan-500 transition">
              <Upload size={45} className="mx-auto text-slate-400" />

              <h3 className="text-white font-bold text-lg mt-5">
                Upload Security Logs
              </h3>

              <p className="text-slate-500 mt-2 text-sm">
                Supported formats: CSV, JSON
              </p>

              <input
                type="file"
                accept=".csv,.json"
                className="mt-6 block mx-auto text-sm text-slate-400"
                onChange={async (e) => {
                  const file = e.target.files[0];

                  if (!file) return;

                  try {
                    await uploadLogs(file);
                    await loadLogs();
                    alert("Logs uploaded successfully");
                  } catch (error) {
                    console.error("Upload failed", error);
                    alert("Upload failed");
                  }
                }}
              />
            </div>

            <div className="bg-[#020617] rounded-3xl p-6 border border-slate-800">
              <h3 className="text-white font-bold text-lg">Upload Pipeline</h3>

              <div className="mt-6 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                    <FileText size={20} className="text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-white font-semibold">File Validation</p>
                    <p className="text-slate-500 text-sm">
                      CSV / JSON verification
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                    <Activity size={20} className="text-purple-400" />
                  </div>
                  <div>
                    <p className="text-white font-semibold">Threat Analysis</p>
                    <p className="text-slate-500 text-sm">
                      Detection engine scans logs
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                    <Shield size={20} className="text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-white font-semibold">Alert Generation</p>
                    <p className="text-slate-500 text-sm">
                      Threats create alerts automatically
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}