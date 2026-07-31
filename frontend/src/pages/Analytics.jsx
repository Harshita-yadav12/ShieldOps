import { useEffect, useState } from "react";
import Sidebar from "../layouts/Sidebar";
import Header from "../layouts/Header";

import {
  getDashboardSummary,
  getSeverityDistribution,
  getThreatTrend,
  getRecentAlerts,
} from "../api/dashboard";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";


const severityColors = {
  Critical: "#ef4444",
  High: "#f97316",
  Medium: "#eab308",
  Low: "#22c55e",
};


function StatCard({title,value,icon}) {
  return (
    <div className="bg-[#111827] border border-slate-800 rounded-3xl p-6">
      <div className="text-slate-400 text-sm">{icon} {title}</div>
      <div className="text-4xl font-black mt-4">{value}</div>
      <div className="text-xs text-cyan-400 mt-3">
        Real-time monitoring
      </div>
    </div>
  );
}


export default function Analytics(){

  const [summary,setSummary] = useState({});
  const [severity,setSeverity] = useState([]);
  const [trend,setTrend] = useState([]);
  const [alerts,setAlerts] = useState([]);
  const [loading,setLoading] = useState(true);


  useEffect(()=>{

    async function load(){

      try{

        const s = await getDashboardSummary();
        setSummary(s);


        const sev = await getSeverityDistribution();

        setSeverity([
          {name:"Critical", value:sev.critical || 0},
          {name:"High", value:sev.high || 0},
          {name:"Medium", value:sev.medium || 0},
          {name:"Low", value:sev.low || 0},
        ]);


        const t = await getThreatTrend(7);

        setTrend(
          Array.isArray(t)
          ? t
          : t.trend || []
        );


        const a = await getRecentAlerts();

        setAlerts(
          a.items || a || []
        );


      }catch(e){
        console.error(e);
      }
      finally{
        setLoading(false);
      }

    }

    load();

  },[]);


  const risk =
    Math.min(
      100,
      (summary.high_risk_alerts || 0) * 12
    );


  const attackTypes = alerts.map(a=>({
    name:a.title || "Threat",
    value:1
  }));


  return (

    <div className="flex min-h-screen bg-[#020617] text-white">

      <Sidebar/>

      <main className="flex-1 p-8">

        <Header/>

        <div className="mt-8">
          <h1 className="text-4xl font-black">
            Security Operations Center
          </h1>

          <p className="text-slate-400 mt-2">
            Threat intelligence, risk analytics and security monitoring
          </p>
        </div>


        <section className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-5">

          <StatCard title="Security Logs" value={summary.total_logs || 0} icon="📝"/>
          <StatCard title="Alerts" value={summary.total_alerts || 0} icon="🚨"/>
          <StatCard title="Open Cases" value={summary.open_alerts || 0} icon="🔎"/>
          <StatCard title="High Risk" value={summary.high_risk_alerts || 0} icon="⚠️"/>
          <StatCard title="Indicators" value={summary.active_indicators || 0} icon="🌐"/>
          <StatCard title="Risk Score" value={`${risk}/100`} icon="🛡️"/>

        </section>



        <section className="mt-8 grid xl:grid-cols-2 gap-6">


          <div className="bg-[#111827] border border-slate-800 rounded-3xl p-8">

            <h2 className="text-2xl font-bold">
              Threat Severity
            </h2>

            <div className="h-[350px] mt-5">

              <ResponsiveContainer>

                <PieChart>

                  <Pie data={severity} dataKey="value" nameKey="name" outerRadius={120} label>

                    {severity.map((s,i)=>
                      <Cell key={i} fill={severityColors[s.name]}/>
                    )}

                  </Pie>

                  <Tooltip/>

                </PieChart>

              </ResponsiveContainer>

            </div>

          </div>




          <div className="bg-[#111827] border border-slate-800 rounded-3xl p-8">

            <h2 className="text-2xl font-bold">
              Threat Activity Trend
            </h2>

            <div className="h-[350px] mt-5">

              <ResponsiveContainer>

                <LineChart data={trend}>

                  <CartesianGrid strokeDasharray="3 3"/>

                  <XAxis dataKey="date"/>

                  <YAxis/>

                  <Tooltip/>

                  <Line dataKey="count" type="monotone" strokeWidth={3}/>

                </LineChart>

              </ResponsiveContainer>

            </div>

          </div>


        </section>




        <section className="mt-8 grid xl:grid-cols-2 gap-6">


          <div className="bg-[#111827] border border-slate-800 rounded-3xl p-8">

            <h2 className="text-2xl font-bold">
              Attack Categories
            </h2>

            <div className="h-[300px] mt-5">

              <ResponsiveContainer>

                <BarChart data={attackTypes}>

                  <XAxis dataKey="name"/>

                  <YAxis/>

                  <Tooltip/>

                  <Bar dataKey="value"/>

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>



          <div className="bg-[#111827] border border-slate-800 rounded-3xl p-8">

            <h2 className="text-2xl font-bold">
              Security Health
            </h2>

            <div className="text-7xl font-black mt-10">
              {100-risk}
            </div>

            <p className="text-slate-400 mt-3">
              Overall protection score
            </p>

          </div>


        </section>



        <section className="mt-8 bg-[#111827] border border-slate-800 rounded-3xl p-8">

          <h2 className="text-2xl font-bold">
            Live Threat Feed
          </h2>


          <div className="mt-5 space-y-4">

            {alerts.map(alert=>(

              <div key={alert.id}
              className="bg-[#020617] border border-slate-800 rounded-2xl p-5">

                <div className="flex justify-between">

                  <span className="font-bold">
                    {alert.title || "Threat Detected"}
                  </span>

                  <span className="text-orange-400">
                    {alert.severity}
                  </span>

                </div>

                <p className="text-slate-400 mt-2">
                  {alert.description || "Security event detected"}
                </p>

              </div>

            ))}

          </div>

        </section>


      </main>

    </div>

  );

}