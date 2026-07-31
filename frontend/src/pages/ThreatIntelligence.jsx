import { useEffect, useMemo, useState } from "react";
import { getThreatIndicators } from "../api/threatIntel";

import {
  Shield,
  Globe,
  Network,
  AlertTriangle,
  Search,
  RefreshCw,
  UserCheck,
  TrendingUp,
  Clock,
  Target,
  Crosshair,
  MapPin,
  FileText,
  Sparkles,
  ArrowRight,
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import Header from "../layouts/Header";



/* =========================
   STATIC UI DATA
========================= */


const OVERVIEW = [
  {
    key: "indicators",
    label: "Active Threat Indicators",
    value: "0",
    trend: "+0%",
    trendUp: true,
    icon: Shield,
    accent: "#22d3ee",
  },
  {
    key: "ips",
    label: "Malicious IP Addresses",
    value: "0",
    trend: "+0%",
    trendUp: true,
    icon: Globe,
    accent: "#f87171",
  },
  {
    key: "domains",
    label: "Suspicious Domains",
    value: "0",
    trend: "-0%",
    trendUp: false,
    icon: Network,
    accent: "#fb923c",
  },
  {
    key: "matches",
    label: "Threat Matches Today",
    value: "0",
    trend: "+0%",
    trendUp: true,
    icon: AlertTriangle,
    accent: "#4ade80",
  },
];



const REGIONS = [
  {
    region:"Eastern Europe",
    attacks:1284,
    level:"critical",
    top:"22%",
    left:"54%"
  },
  {
    region:"East Asia",
    attacks:968,
    level:"high",
    top:"34%",
    left:"78%"
  }
];



const REPORTS = [
{
 id:1,
 title:"Threat intelligence report generated",
 severity:"HIGH",
 date:"Today"
}
];



/* =========================
   HELPERS
========================= */


const SEVERITY_STYLES={

CRITICAL:{
color:"#f87171",
bg:"rgba(248,113,113,.12)",
border:"rgba(248,113,113,.35)"
},

HIGH:{
color:"#fb923c",
bg:"rgba(251,146,60,.12)",
border:"rgba(251,146,60,.35)"
},

MEDIUM:{
color:"#facc15",
bg:"rgba(250,204,21,.12)",
border:"rgba(250,204,21,.35)"
},

LOW:{
color:"#4ade80",
bg:"rgba(74,222,128,.12)",
border:"rgba(74,222,128,.35)"
}

};



const STATUS_STYLES={

Active:{
color:"#22d3ee",
dot:"#22d3ee"
},

Blocked:{
color:"#f87171",
dot:"#f87171"
}

};



function riskColor(score){

if(score>=85)
return "#f87171";

if(score>=60)
return "#fb923c";

if(score>=40)
return "#facc15";

return "#4ade80";

}




function Card({children,className=""}){

return(

<div
className={`
rounded-xl
border
border-slate-800/80
bg-[#111827]/70
backdrop-blur-sm
${className}
`}
>

{children}

</div>

)

}



function SeverityBadge({severity}){

const s =
SEVERITY_STYLES[severity]
||
SEVERITY_STYLES.LOW;


return(

<span
className="
px-2
py-1
rounded-md
text-xs
font-semibold
"
style={{
color:s.color,
backgroundColor:s.bg,
border:`1px solid ${s.border}`
}}
>

{severity}

</span>

)

}



function StatusPill({status}){


const s =
STATUS_STYLES[status]
||
STATUS_STYLES.Active;


return(

<span
className="
flex
items-center
gap-2
text-xs
"
style={{
color:s.color
}}
>

<span
className="
h-2
w-2
rounded-full
"
style={{
backgroundColor:s.dot
}}
/>

{status}

</span>

)

}



function OverviewCard({
label,
value,
trend,
trendUp,
icon:Icon,
accent
}){


return(

<Card className="p-5">


<div
className="
flex
justify-between
"
>

<div
className="
h-11
w-11
rounded-lg
flex
items-center
justify-center
"
style={{
backgroundColor:`${accent}1a`
}}
>

<Icon
style={{
color:accent
}}
/>

</div>


<span
className="
text-xs
text-green-400
"
>

{trend}

</span>


</div>



<p
className="
mt-4
text-2xl
font-bold
"
>

{value}

</p>


<p
className="
text-sm
text-slate-400
"
>

{label}

</p>


</Card>

)

}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */
export default function ThreatIntelligence() {

  const [backendThreats,setBackendThreats] = useState([]);

  const [loading,setLoading] = useState(true);

  const [search,setSearch] = useState("");

  const [selectedId,setSelectedId] = useState(null);



  async function loadThreats(){

    try{

      setLoading(true);


      const response =
        await getThreatIndicators();


      setBackendThreats(
        response.items || []
      );


    }
    catch(error){

      console.error(
        "Threat loading failed",
        error
      );

      setBackendThreats([]);

    }
    finally{

      setLoading(false);

    }

  }




  useEffect(()=>{

    loadThreats();

  },[]);





  const feed = useMemo(()=>{


    const formatted =
  backendThreats
  .filter((t)=>t.is_active)
  .map((t)=>({

        id:t.id,

       type: t.indicator_type || "Unknown",

       threatType: t.threat_type || "Unknown",


        indicator:
          t.value,


        severity:
          t.severity
          ?
          t.severity.toUpperCase()
          :
          "LOW",


        source:
          t.source ||
          "Unknown",


        time:
          new Date(
            t.created_at
          ).toLocaleString(),


        status:
          t.is_active
          ?
          "Active"
          :
          "Blocked",


        category:
          t.threat_type,


        risk:
          t.confidence_score || 0,


        confidence:
          t.confidence_score || 0,


        firstSeen:
          t.first_seen,


        lastDetected:
          t.last_seen,


        description:
          t.description || 
          "No description available",


        mitre:[]

      }));





    const q =
      search
      .toLowerCase()
      .trim();



    if(!q)
      return formatted;



    return formatted.filter(
      (t)=>

      t.indicator
      ?.toLowerCase()
      .includes(q)

      ||

      t.type
      ?.toLowerCase()
      .includes(q)

      ||

      t.source
      ?.toLowerCase()
      .includes(q)

    );


  },[
    backendThreats,
    search
  ]);

  const stats = {
  indicators: feed.length,

  ips: feed.filter(
    t =>
    t.type?.toLowerCase() === "ip"
).length,


domains: feed.filter(
    t =>
    t.type?.toLowerCase() === "domain"
).length,

  matches: feed.filter(
    t =>
      t.severity === "HIGH" ||
      t.severity === "CRITICAL"
  ).length
};






  const selected =
    feed.find(
      (t)=>
      t.id === selectedId
    )
    ||
    feed[0]
    ||
    null;





return (

<div className="
flex
min-h-screen
bg-[#020617]
text-white
">


<Sidebar />


<main className="
flex-1
p-8
overflow-y-auto
">


<Header />



<section className="
mt-8
flex
justify-between
items-center
">

<div>

<h1 className="
text-3xl
font-bold
">

Threat Intelligence Center

</h1>


<p className="
text-slate-400
mt-2
">

Monitor threats and malicious indicators

</p>

</div>



<div className="
flex
gap-3
">


<div className="
relative
">

<Search
className="
absolute
left-3
top-3
h-4
text-slate-500
"/>


<input

value={search}

onChange={
(e)=>
setSearch(e.target.value)
}

placeholder="
Search threats
"

className="
bg-[#111827]
border
border-slate-800
rounded-lg
pl-10
py-2
px-3
"
/>


</div>




<button

onClick={loadThreats}

className="
flex
gap-2
items-center
bg-[#111827]
border
border-slate-800
px-4
rounded-lg
"

>

<RefreshCw size={16}/>

Refresh

</button>


</div>


</section>






<section className="
mt-6
grid
grid-cols-1
sm:grid-cols-2
xl:grid-cols-4
gap-5
">


{
OVERVIEW.map((c)=>(

<OverviewCard

key={c.key}

label={c.label}

value={
  c.key==="indicators"
  ?
  stats.indicators
  :
  c.key==="ips"
  ?
  stats.ips
  :
  c.key==="domains"
  ?
  stats.domains
  :
  stats.matches
}

trend={c.trend}

trendUp={c.trendUp}

icon={c.icon}

accent={c.accent}

/>

))

}


</section>







<section className="
mt-6
grid
xl:grid-cols-3
gap-6
">


<Card className="
xl:col-span-2
overflow-hidden
">


<div className="
p-5
border-b
border-slate-800
flex
justify-between
">

<h2 className="
font-bold
">

Live Threat Feed

</h2>


<span className="
text-slate-400
text-sm
">

{feed.length} indicators

</span>

</div>





{

loading ?


<div className="
p-10
text-center
text-slate-400
">

Loading threats...

</div>


:

<table className="
w-full
text-sm
">


<thead>

<tr className="
text-slate-500
uppercase
text-xs
">

<th className="p-4 text-left">
Type
</th>

<th className="p-4 text-left">
Indicator
</th>

<th className="p-4 text-left">
Severity
</th>

<th className="p-4 text-left">
Source
</th>

<th className="p-4 text-left">
Status
</th>


</tr>

</thead>



<tbody>


{

feed.map((t)=>(


<tr

key={t.id}

onClick={()=>
setSelectedId(t.id)
}

className="
border-t
border-slate-800
hover:bg-slate-800/40
cursor-pointer
"


>


<td className="p-4">

{t.type}

</td>


<td className="
p-4
font-mono
text-cyan-300
">

{t.indicator}

</td>



<td className="p-4">

<SeverityBadge
severity={t.severity}
/>

</td>



<td className="p-4">

{t.source}

</td>



<td className="p-4">

<StatusPill
status={t.status}
/>

</td>



</tr>


))


}


</tbody>


</table>


}


</Card>








<Card className="p-6">


<div className="
flex
gap-2
items-center
">

<Crosshair
className="
text-cyan-400
"
/>


<h2 className="
font-bold
">

Threat Investigation

</h2>


</div>





{

selected ?

<div className="mt-6">


<p className="
text-cyan-300
font-mono
">

{selected.indicator}

</p>



<div className="
mt-5
space-y-3
text-sm
">


<p>
Threat:
<b className="float-right">
{selected.threatType}
</b>
</p>

<p>
  Indicator Type:
  <b className="float-right">
    {selected.type}
  </b>
</p>


<p>
Severity:
<b className="float-right">
{selected.severity}
</b>
</p>


<p>
Source:
<b className="float-right">
{selected.source}
</b>
</p>



<p>
Risk:
<b className="float-right">
{selected.risk}/100
</b>
</p>



<p>
Confidence:
<b className="float-right">
{selected.confidence}%
</b>
</p>


</div>





<div className="mt-6">


<p className="
text-slate-400
text-sm
">

Description

</p>


<p className="mt-2">

{selected.description}

</p>


</div>


</div>


:

<p className="
text-slate-500
mt-10
text-center
">

Select a threat

</p>


}


</Card>



</section>
{/* ================= THREAT VISUALIZATION ================= */}

<section className="
mt-6
grid
xl:grid-cols-3
gap-6
">


{/* Threat Activity Chart */}

<Card className="
xl:col-span-2
p-6
">


<div className="
flex
justify-between
items-center
mb-6
">

<h2 className="
font-bold
text-lg
">

Threat Activity

</h2>


<span className="
text-cyan-400
text-sm
">

Last 24 Hours

</span>


</div>



<div className="
h-60
flex
items-end
gap-4
">


{
[35,55,40,75,60,90,65,80].map(
(value,index)=>(

<div
key={index}
className="
flex-1
bg-cyan-400/20
rounded-t-lg
relative
"
style={{
height:`${value}%`
}}
>

<div
className="
absolute
bottom-0
w-full
bg-cyan-400
rounded-t-lg
"
style={{
height:"30%"
}}
/>


</div>

)

)

}


</div>


</Card>





{/* Global Threat Location */}

<Card
className="
p-6
"
>


<div className="
flex
items-center
gap-2
mb-5
">

<Globe
className="
text-cyan-400
"
/>


<h2 className="
font-bold
">

Global Threat Locations

</h2>


</div>



<div
className="
relative
h-60
bg-slate-900
rounded-xl
overflow-hidden
"
>


<div
className="
absolute
top-10
left-20
h-3
w-3
rounded-full
bg-red-500
animate-pulse
"
/>



<div
className="
absolute
top-20
right-20
h-3
w-3
rounded-full
bg-orange-400
"
/>



<div
className="
absolute
bottom-20
left-40
h-3
w-3
rounded-full
bg-yellow-400
"
/>



<p className="
absolute
bottom-3
left-4
text-xs
text-slate-500
">

Live attack origin tracking

</p>


</div>


</Card>


</section>





{/* ================= REPORTS ================= */}


<section className="
mt-6
grid
xl:grid-cols-2
gap-6
">


<Card
className="
p-6
"
>

<h2 className="
font-bold
mb-5
">

Recent Intelligence Reports

</h2>


{
REPORTS.map(report=>(

<div
key={report.id}
className="
border
border-slate-800
rounded-xl
p-4
mb-3
"
>


<div className="
flex
justify-between
">

<p>
{report.title}
</p>


<SeverityBadge
severity={report.severity}
/>


</div>


<p className="
text-sm
text-slate-500
mt-2
">

{report.date}

</p>


</div>


))
}


</Card>





<Card
className="
p-6
"
>


<h2 className="
font-bold
mb-5
">

AI Threat Analysis

</h2>



<div className="
bg-slate-900
rounded-xl
p-5
text-slate-300
"
>


<Sparkles
className="
text-cyan-400
mb-3
"
/>


<p>

AI engine analyzed current indicators and detected possible malicious activity patterns.

</p>


</div>


</Card>


</section>






</main>


</div>


);


}