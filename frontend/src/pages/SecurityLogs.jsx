import { useEffect, useState, useMemo } from "react";
import api from "../api/axios";
import {
  Search,
  RefreshCw,
  Shield,
  X,
  AlertTriangle,
  Activity,
  Clock,
  Globe,
  User,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Target,
  Upload,
  Database,
  FileText
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import Header from "../layouts/Header";
import { getSecurityLogs } from "../api/securityLogs";

import {
  getAlerts,
  uploadLogs
} from "../api/dashboard";



export default function SecurityLogs() {

  const [logs, setLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);
  const [loading, setLoading] = useState(true);


  const [search, setSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");

  const [page, setPage] = useState(1);
  const pageSize = 10;


  async function loadData() {

    try {

      setLoading(true);

      const logsResponse = await getSecurityLogs();
      const alertsResponse = await getAlerts();

      setLogs(
        logsResponse.items || logsResponse || []
      );

      setAlerts(
        alertsResponse.items || alertsResponse || []
      );

    }
    catch(error) {

      console.error(
        "Security logs loading failed",
        error
      );

      setLogs([]);
      setAlerts([]);

    }
    finally {

      setLoading(false);

    }

  }


  useEffect(()=>{

    loadData();

  },[]);



  const filteredLogs = useMemo(()=>{

    return logs.filter((log)=>{

      const text =
      `
      ${log.event_type || ""}
      ${log.source_ip || ""}
      ${log.username || ""}
      ${log.action || ""}
      `.toLowerCase();


      return (
        text.includes(search.toLowerCase())
        &&
        (
          !eventFilter ||
          log.event_type === eventFilter
        )
        &&
        (
          !actionFilter ||
          log.action === actionFilter
        )
      );

    });

  },[
    logs,
    search,
    eventFilter,
    actionFilter
  ]);



  const stats = {

    total:
    logs.length,

    blocked:
    logs.filter(
      l=>l.action==="blocked"
    ).length,


    failed:
    logs.filter(
      l=>l.action==="failed"
    ).length,


    uniqueIPs:
    new Set(
      logs.map(l=>l.source_ip)
    ).size

  };



  const relatedAlerts = selectedLog
?
alerts.filter(
  alert =>
  Number(alert.security_log_id) === Number(selectedLog.id)
)
:
[];



  const visibleLogs =
  filteredLogs.slice(
    (page-1)*pageSize,
    page*pageSize
  );



  return (

    <div className="flex min-h-screen bg-[#020617] text-white overflow-hidden">

      <Sidebar/>

<main
 className={`
 flex-1
 p-8
 overflow-y-auto
 transition-all
 duration-300
 ${selectedLog ? "pr-[420px]" : ""}
 `}
>

        <Header/>


        <div className="mt-8 flex justify-between items-center">

          <div>

            <h1 className="text-3xl font-bold">
              Security Logs Center
            </h1>

            <p className="text-slate-400 mt-2">
              Investigate security events and correlate threats
            </p>

          </div>


          <button
            onClick={loadData}
            className="flex gap-2 items-center px-4 py-3 rounded-xl bg-slate-900 border border-slate-800"
          >
            <RefreshCw size={16}/>
            Refresh
          </button>

        </div>



        <div className="grid md:grid-cols-4 gap-5 mt-8">

          {[
            ["Total Logs",stats.total,Activity],
            ["Blocked",stats.blocked,Shield],
            ["Failed",stats.failed,AlertTriangle],
            ["Unique IPs",stats.uniqueIPs,Globe]
          ].map(([title,value,Icon])=>(

            <div
              key={title}
              className="bg-[#111827] border border-slate-800 rounded-2xl p-5"
            >

              <Icon className="text-cyan-400"/>

              <p className="text-slate-400 mt-3">
                {title}
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {value}
              </h2>

            </div>

          ))}

        </div>



        <div className="mt-8 bg-[#111827] border border-slate-800 rounded-2xl p-5">

          <div className="grid md:grid-cols-3 gap-4">

            <div className="flex items-center gap-3 bg-[#020617] px-4 rounded-xl">

              <Search size={18}/>

              <input
                value={search}
                onChange={e=>setSearch(e.target.value)}
                placeholder="Search logs"
                className="bg-transparent outline-none py-3 w-full"
              />

            </div>


            <select
              onChange={e=>setEventFilter(e.target.value)}
              className="bg-[#020617] rounded-xl px-4"
            >
              <option value="">
                All Events
              </option>

              {[...new Set(logs.map(l=>l.event_type))].map(e=>
                <option key={e}>{e}</option>
              )}

            </select>


            <select
              onChange={e=>setActionFilter(e.target.value)}
              className="bg-[#020617] rounded-xl px-4"
            >

              <option value="">
                All Actions
              </option>

              {[...new Set(logs.map(l=>l.action))].map(a=>
                <option key={a}>{a}</option>
              )}

            </select>


          </div>


        </div>




        <div className="mt-6 bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">

          <table className="w-full table-fixed">

           <thead>

<tr className="border-b border-slate-800 text-slate-400">

<th className="p-4 text-left w-[22%]">
  Event
</th>

<th className="w-[18%]">
  Source IP
</th>

<th className="w-[18%]">
  User
</th>

<th className="w-[12%]">
  Severity
</th>

<th className="w-[12%]">
  Action
</th>

<th className="w-[18%]">
  Time
</th>

</tr>

</thead>


            <tbody>

            {
            loading
            ?
            <tr>
              <td className="p-6">
                Loading...
              </td>
            </tr>

            :

            visibleLogs.map(log=>(

              <tr
                key={log.id}
                onClick={()=>setSelectedLog(log)}
                className="border-b border-slate-800 hover:bg-slate-900 cursor-pointer"
              >

                <td className="p-4 w-[25%] flex gap-3 items-center">
                  <Shield size={17} className="text-cyan-400"/>
                  {log.event_type}
                </td>
                <td className="w-[20%]">
  {log.source_ip}
</td>

<td className="w-[18%]">
  {log.username}
</td>

<td className="w-[12%]">
  <span
    className={`
      px-3 py-1 rounded-full text-xs font-semibold
      ${
        log.action === "blocked" || log.action === "failed"
          ? "bg-red-500/20 text-red-400"
          : "bg-green-500/20 text-green-400"
      }
    `}
  >
    {log.action === "blocked" || log.action === "failed"
      ? "HIGH"
      : "LOW"}
  </span>
</td>

<td className="w-[12%] text-red-400">
  {log.action}
</td>

<td className="w-[20%]">
  {log.created_at
    ? new Date(log.created_at).toLocaleString()
    : "-"}
</td>

               <td className="w-[18%]">
  {log.username}
</td>

<td className="w-[12%]">
  <span
    className={`
      px-3 py-1 rounded-full text-xs font-semibold
      ${
        log.action === "blocked" || log.action === "failed"
          ? "bg-red-500/20 text-red-400"
          : "bg-green-500/20 text-green-400"
      }
    `}
  >
    {log.action === "blocked" || log.action === "failed"
      ? "HIGH"
      : "LOW"}
  </span>
</td>

<td className="w-[12%] text-red-400">
  {log.action}
</td>

                <td>
                  {log.created_at
                  ?
                  new Date(log.created_at).toLocaleString()
                  :
                  "-"
                  }
                </td>

              </tr>

            ))

            }

            </tbody>

          </table>
          


          <div className="p-4 flex justify-end gap-3">

            <button
              onClick={()=>setPage(Math.max(1,page-1))}
              className="p-2 bg-slate-900 rounded"
            >
              <ChevronLeft/>
            </button>


            <button
              onClick={()=>setPage(page+1)}
              className="p-2 bg-slate-900 rounded"
            >
              <ChevronRight/>
            </button>

          </div>

        </div>



       
        {
selectedLog &&

<aside
className="
fixed
right-0
top-0
h-screen
w-[420px]
bg-[#020617]
border-l
border-slate-800
p-6
z-40
overflow-y-auto
shadow-2xl
"
>


<div className="flex justify-between items-center">

<h2 className="text-xl font-bold">
Threat Investigation
</h2>


<button
onClick={()=>setSelectedLog(null)}
>
<X/>
</button>





</div>
<div className="mt-8 space-y-5">


<div>

<p className="text-slate-400 text-sm">
Event Type
</p>

<p className="text-lg font-semibold">
{selectedLog.event_type}
</p>

</div>



<div>

<p className="text-slate-400 text-sm">
Source IP
</p>

<p className="text-cyan-400 font-mono">
{selectedLog.source_ip}
</p>

</div>



<div>

<p className="text-slate-400 text-sm">
User
</p>

<p>
{selectedLog.username}
</p>

</div>



<div>

<p className="text-slate-400 text-sm">
Action
</p>

<p className="text-red-400">
{selectedLog.action}
</p>

</div>



<div className="
flex
items-center
gap-3
bg-red-500/10
border
border-red-500/20
rounded-xl
p-4
">

<Target className="text-red-400"/>

<div>

<p className="text-sm text-slate-400">
Threat Status
</p>

<p className="font-bold text-red-400">
Suspicious Activity
</p>

</div>

</div>


</div>





<div className="mt-8">

<div className="mt-8">

<h3 className="
flex
gap-2
items-center
font-bold
mb-4
">

<Target size={18}/>

Threat Analysis

</h3>


{

relatedAlerts.length > 0 && (

<div className="
bg-red-500/10
border
border-red-500/20
rounded-xl
p-4
space-y-4
">


<div>

<p className="text-slate-400 text-sm">
Threat
</p>

<p className="font-semibold">
{
relatedAlerts[0].title
}
</p>

</div>



<div className="flex justify-between">

<p className="text-slate-400">
Severity
</p>

<p className="
text-red-400
font-bold
uppercase
">

{
relatedAlerts[0].severity
}

</p>

</div>



<div className="flex justify-between">

<p className="text-slate-400">
Risk Score
</p>

<p className="font-bold">

{
relatedAlerts[0].risk_score
}/100

</p>

</div>



<div className="flex justify-between">

<p className="text-slate-400">
Status
</p>

<p className="text-yellow-400 uppercase">

{
relatedAlerts[0].status
}

</p>

</div>



<div>

<p className="text-slate-400 text-sm">
Detection Reason
</p>

<p className="text-sm mt-2">
{
relatedAlerts[0].detection_reason
}
</p>

</div>


</div>

)

}

</div>
<h3 className="flex gap-2 items-center font-bold">

<Crosshair size={18}/>

Related Alerts

</h3>



{
relatedAlerts.length === 0

?

<p className="text-slate-400 mt-4">
No alerts linked with this log
</p>


:

relatedAlerts.map(alert=>(


<div
key={alert.id}
className="
mt-4
bg-red-500/10
border
border-red-500/30
rounded-xl
p-4
"
>


<p className="font-semibold">

{alert.title}

</p>


<div className="mt-3 space-y-2 text-sm">


<p>
Severity:

<span className="float-right text-red-400">
{alert.severity.toUpperCase()}
</span>

</p>


<p>
Risk Score:

<span className="float-right">
{alert.risk_score}/100
</span>

</p>



<p>
Status:

<span className="float-right text-yellow-400">
{alert.status}
</span>

</p>


</div>



<p className="mt-3 text-xs text-slate-400">

{alert.detection_reason}

</p>


</div>


))

}


</div>


</aside>

}
<section className="
mt-8
mb-8
bg-[#111827]
border
border-slate-800
rounded-3xl
p-6
">

<div className="
flex
items-center
gap-3
mb-6
">

<div className="
w-12
h-12
rounded-2xl
bg-cyan-500/10
flex
items-center
justify-center
">

<Upload className="text-cyan-400"/>

</div>


<div>

<h2 className="text-2xl font-bold">
Bulk Log Upload
</h2>


<p className="text-slate-400 text-sm">
Import CSV or JSON security events
</p>


</div>

</div>




<div className="
border-2
border-dashed
border-slate-700
rounded-3xl
p-10
text-center
">


<Upload
size={45}
className="
mx-auto
text-slate-400
"
/>


<h3 className="
text-lg
font-bold
mt-5
">

Upload Security Logs

</h3>


<p className="
text-slate-500
mt-2
">

Supported formats: CSV, JSON

</p>



<input

type="file"

accept=".csv,.json"

className="
mt-6
block
mx-auto
text-sm
text-slate-400
"


onChange={async(e)=>{

const file=e.target.files[0];


if(!file)
return;


try{

await uploadLogs(file);

await loadData();


alert(
"Logs uploaded successfully"
);


}

catch(error){

console.error(
"Upload failed",
error
);


alert(
"Upload failed"
);

}


}}

/>


</div>


</section>

      </main>

    </div>

  );

}