import { 
  useEffect,
  useMemo,
  useState
} from "react";


import {
  AlertTriangle,
  ShieldAlert,
  Activity,
  Search,
  Clock,
  Eye,
  X,
  Radar,
  Zap,
  Server,
  Globe,
  ShieldCheck,
  TrendingUp,
  Filter,
  Target,
  Database,
  User,
  ChevronDown,
  ExternalLink,
  CheckCircle,
  AlertCircle
} from "lucide-react";


import Sidebar from "../layouts/Sidebar";
import Header from "../layouts/Header";

import {
  getAlerts,
  updateAlertStatus
} from "../api/dashboard";


export default function Alerts(){


const [alerts,setAlerts] = useState([]);

const [loading,setLoading] = useState(true);



const [search,setSearch] = useState("");

const [severity,setSeverity] = useState("all");

const [status,setStatus] = useState("all");

const [sort,setSort] = useState("latest");



const [selectedAlert,setSelectedAlert] = useState(null);

const handleStatusUpdate = async (status) => {
  try {

    console.log("Updating alert:", selectedAlert.id, status);

    await updateAlertStatus(
      selectedAlert.id,
      status
    );

    const updatedAlerts = await getAlerts();

    setAlerts(updatedAlerts);

    setSelectedAlert({
      ...selectedAlert,
      status
    });

  } catch (error) {
    console.error(
      "Failed to update alert status",
      error
    );
  }
};

const [showDetails,setShowDetails] = useState(false);





useEffect(()=>{


async function fetchAlerts(){


try{


const response = await getAlerts();


setAlerts(
response.items || response || []
);


}
catch(error){


console.error(
"Failed loading alerts",
error
);


}
finally{


setLoading(false);


}


}



fetchAlerts();



},[]);
// ===============================
// THREAT INTELLIGENCE CALCULATIONS
// ===============================


const stats = {


total:
alerts.length,



critical:
alerts.filter(
(alert)=>
alert.severity === "critical"
).length,



high:
alerts.filter(
(alert)=>
alert.severity === "high"
).length,



medium:
alerts.filter(
(alert)=>
alert.severity === "medium"
).length,



low:
alerts.filter(
(alert)=>
alert.severity === "low"
).length,


open:
alerts.filter(
(alert)=>
alert.status === "open" ||
alert.status === "investigating"
).length,



investigating:
alerts.filter(
(alert)=>
alert.status === "investigating"
).length,


};






// ===============================
// RISK ANALYSIS
// ===============================


const averageRisk = alerts.length

?
Math.round(

alerts.reduce(

(total,alert)=>

total + Number(alert.risk_score || 0)

,0)

/

alerts.length

)

:

0;






const threatLevel =

averageRisk >= 80

?

"CRITICAL"

:

averageRisk >= 60

?

"HIGH"

:

averageRisk >= 30

?

"MEDIUM"

:

"LOW";








// ===============================
// SEVERITY DISTRIBUTION
// ===============================


const severityPercentage = {


critical:

alerts.length

?

Math.round(
(stats.critical / alerts.length) * 100
)

:

0,



high:

alerts.length

?

Math.round(
(stats.high / alerts.length) * 100
)

:

0,



medium:

alerts.length

?

Math.round(
(stats.medium / alerts.length) * 100
)

:

0,



low:

alerts.length

?

Math.round(
(stats.low / alerts.length) * 100
)

:

0,


};







// ===============================
// FILTER + SORT ENGINE
// ===============================


const filteredAlerts = useMemo(()=>{


let result = alerts.filter(
(alert)=>{


const searchableText = `

${alert.title || ""}

${alert.description || ""}

${alert.detection_reason || ""}

${alert.status || ""}

${alert.severity || ""}

`.toLowerCase();





const matchesSearch =

searchableText.includes(
search.toLowerCase()
);






const matchesSeverity =

severity === "all"

||

alert.severity === severity;






const matchesStatus =

status === "all"

||

alert.status === status;






return (

matchesSearch

&&

matchesSeverity

&&

matchesStatus

);


}

);








if(sort === "risk"){


result.sort(

(a,b)=>

Number(b.risk_score || 0)

-

Number(a.risk_score || 0)

);


}





if(sort === "latest"){


result.sort(

(a,b)=>

new Date(b.detected_at)

-

new Date(a.detected_at)

);


}





return result;



},[

alerts,

search,

severity,

status,

sort

]);








// ===============================
// COLORS
// ===============================


const severityStyles = {


critical:

"text-red-400 bg-red-500/10 border-red-500/30",



high:

"text-orange-400 bg-orange-500/10 border-orange-500/30",



medium:

"text-yellow-400 bg-yellow-500/10 border-yellow-500/30",



low:

"text-cyan-400 bg-cyan-500/10 border-cyan-500/30",


};





const statusStyles = {


open:

"text-red-400 bg-red-500/10",


investigating:

"text-yellow-400 bg-yellow-500/10",


resolved:

"text-emerald-400 bg-emerald-500/10",


};
return (

<div className="flex min-h-screen bg-[#020617]">

<Sidebar />


<main className="
flex-1
p-8
overflow-y-auto
">


<Header />



{/* ================================
    SOC HERO HEADER
================================ */}


<section className="mt-8">


<div className="
relative
overflow-hidden
rounded-3xl
border
border-slate-800
bg-gradient-to-br
from-[#111827]
via-[#0f172a]
to-[#020617]
p-8
">



{/* Glow */}

<div className="
absolute
right-0
top-0
w-96
h-96
bg-cyan-500/10
blur-3xl
rounded-full
"/>




<div className="
relative
flex
flex-col
xl:flex-row
justify-between
gap-8
">





{/* LEFT SIDE */}


<div>


<div className="
flex
items-center
gap-4
">


<div className="
w-14
h-14
rounded-2xl
bg-cyan-500/10
border
border-cyan-500/20
flex
items-center
justify-center
">


<Radar
className="text-cyan-400"
size={30}
/>


</div>



<div>


<p className="
text-cyan-400
text-xs
uppercase
tracking-[0.3em]
font-semibold
">

Security Operations Center

</p>



<h1 className="
text-4xl
font-black
text-white
mt-2
">

Threat Monitoring Center

</h1>


</div>


</div>






<p className="
text-slate-400
text-lg
max-w-2xl
mt-6
">

Monitor, analyze and investigate
cybersecurity incidents detected
across your infrastructure.

</p>







<div className="
flex
flex-wrap
gap-4
mt-7
">



<div className="
flex
items-center
gap-3
px-5
py-3
rounded-2xl
bg-emerald-500/10
border
border-emerald-500/20
">


<span className="
w-3
h-3
rounded-full
bg-emerald-400
animate-pulse
"/>


<span className="
text-emerald-400
font-semibold
">

LIVE MONITORING

</span>


</div>






<div className="
flex
items-center
gap-3
px-5
py-3
rounded-2xl
bg-slate-800/60
border
border-slate-700
">


<Server
size={18}
className="text-cyan-400"
/>


<span className="text-slate-300">

Backend Connected

</span>


</div>





</div>


</div>







{/* RIGHT THREAT LEVEL */}



<div className="
w-full
xl:w-[320px]
bg-[#020617]
border
border-slate-800
rounded-3xl
p-6
">



<div className="
flex
justify-between
items-center
">


<p className="
text-slate-400
text-sm
uppercase
tracking-wider
">

Threat Level

</p>


<Zap
className="text-yellow-400"
/>


</div>







<h2 className={`

text-5xl
font-black
mt-5

${

threatLevel === "CRITICAL"

?

"text-red-400"

:

threatLevel === "HIGH"

?

"text-orange-400"

:

threatLevel === "MEDIUM"

?

"text-yellow-400"

:

"text-emerald-400"

}

`}>

{threatLevel}

</h2>







<p className="
text-slate-500
mt-2
">

Calculated from alert risk scores

</p>






<div className="
mt-6
h-3
rounded-full
bg-slate-800
overflow-hidden
">


<div

className={`

h-full
rounded-full

${

threatLevel === "CRITICAL"

?

"bg-red-500"

:

threatLevel === "HIGH"

?

"bg-orange-500"

:

threatLevel === "MEDIUM"

?

"bg-yellow-500"

:

"bg-emerald-500"

}

`}


style={{

width:`${averageRisk}%`

}}


/>


</div>






<div className="
flex
justify-between
mt-4
">


<span className="
text-slate-400
text-sm
">

Risk Score

</span>


<span className="
text-white
font-bold
">

{averageRisk}/100

</span>


</div>



</div>





</div>



</div>


</section>
{/* ==================================
    THREAT STATISTICS CARDS
================================== */}


<section className="mt-8">


<div className="
grid
grid-cols-1
md:grid-cols-2
xl:grid-cols-4
gap-6
">





{/* TOTAL ALERTS */}


<div className="
group
bg-[#111827]
border
border-slate-800
rounded-3xl
p-6
hover:border-cyan-500/50
transition-all
duration-300
">


<div className="
flex
justify-between
items-start
">


<div className="
w-14
h-14
rounded-2xl
bg-cyan-500/10
flex
items-center
justify-center
">


<Activity
className="text-cyan-400"
size={28}
/>


</div>



<TrendingUp
className="
text-emerald-400
"
size={22}
/>


</div>





<p className="
text-slate-400
mt-6
text-sm
">

Total Security Events

</p>



<h2 className="
text-4xl
font-black
text-white
mt-2
">

{stats.total}

</h2>




<p className="
text-emerald-400
text-sm
mt-3
">

↑ Active monitoring enabled

</p>



</div>









{/* CRITICAL THREATS */}



<div className="
bg-[#111827]
border
border-slate-800
rounded-3xl
p-6
hover:border-red-500/50
transition-all
">


<div className="
w-14
h-14
rounded-2xl
bg-red-500/10
flex
items-center
justify-center
">


<AlertTriangle

className="text-red-400"

size={28}

/>


</div>





<p className="
text-slate-400
mt-6
text-sm
">

Critical Threats

</p>



<h2 className="
text-4xl
font-black
text-red-400
mt-2
">

{stats.critical}

</h2>




<p className="
text-slate-500
text-sm
mt-3
">

Immediate response required

</p>



</div>









{/* HIGH RISK */}



<div className="
bg-[#111827]
border
border-slate-800
rounded-3xl
p-6
hover:border-orange-500/50
transition-all
">


<div className="
w-14
h-14
rounded-2xl
bg-orange-500/10
flex
items-center
justify-center
">


<ShieldAlert

className="text-orange-400"

size={28}

/>


</div>





<p className="
text-slate-400
mt-6
text-sm
">

High Risk Alerts

</p>




<h2 className="
text-4xl
font-black
text-orange-400
mt-2
">

{stats.high}

</h2>




<p className="
text-slate-500
text-sm
mt-3
">

Requires analyst review

</p>


</div>










{/* OPEN INCIDENTS */}



<div className="
bg-[#111827]
border
border-slate-800
rounded-3xl
p-6
hover:border-yellow-500/50
transition-all
">


<div className="
w-14
h-14
rounded-2xl
bg-yellow-500/10
flex
items-center
justify-center
">


<Eye

className="text-yellow-400"

size={28}

/>


</div>






<p className="
text-slate-400
mt-6
text-sm
">

Open Investigations

</p>



<h2 className="
text-4xl
font-black
text-yellow-400
mt-2
">

{stats.open}

</h2>




<p className="
text-slate-500
text-sm
mt-3
">

Currently being analyzed

</p>



</div>



</div>


</section>
{/* ======================================
    SEVERITY INTELLIGENCE CENTER
====================================== */}


<section className="mt-8 grid xl:grid-cols-2 gap-6">





{/* SEVERITY DISTRIBUTION */}



<div className="
bg-[#111827]
border
border-slate-800
rounded-3xl
p-6
">



<div className="
flex
justify-between
items-center
">


<div>

<h2 className="
text-xl
font-bold
text-white
">

Severity Intelligence

</h2>


<p className="
text-slate-400
text-sm
mt-1
">

Threat classification overview

</p>


</div>




<Filter

className="text-slate-400"

/>


</div>








<div className="
mt-8
space-y-6
">



{/* Critical */}


<div>


<div className="
flex
justify-between
mb-2
">


<span className="
text-slate-300
">

Critical

</span>


<span className="
text-red-400
font-bold
">

{severityPercentage.critical}%

</span>


</div>



<div className="
h-3
bg-slate-800
rounded-full
overflow-hidden
">


<div

className="
h-full
bg-red-500
rounded-full
transition-all
duration-700
"

style={{

width:`${severityPercentage.critical}%`

}}

/>


</div>


</div>









{/* High */}



<div>


<div className="
flex
justify-between
mb-2
">


<span className="
text-slate-300
">

High

</span>


<span className="
text-orange-400
font-bold
">

{severityPercentage.high}%

</span>


</div>



<div className="
h-3
bg-slate-800
rounded-full
overflow-hidden
">


<div

className="
h-full
bg-orange-500
rounded-full
transition-all
duration-700
"

style={{

width:`${severityPercentage.high}%`

}}

/>


</div>


</div>









{/* Medium */}



<div>


<div className="
flex
justify-between
mb-2
">


<span className="
text-slate-300
">

Medium

</span>


<span className="
text-yellow-400
font-bold
">

{severityPercentage.medium}%

</span>


</div>



<div className="
h-3
bg-slate-800
rounded-full
overflow-hidden
">


<div

className="
h-full
bg-yellow-500
rounded-full
transition-all
duration-700
"

style={{

width:`${severityPercentage.medium}%`

}}

/>


</div>


</div>









{/* Low */}



<div>


<div className="
flex
justify-between
mb-2
">


<span className="
text-slate-300
">

Low

</span>


<span className="
text-cyan-400
font-bold
">

{severityPercentage.low}%

</span>


</div>



<div className="
h-3
bg-slate-800
rounded-full
overflow-hidden
">


<div

className="
h-full
bg-cyan-500
rounded-full
transition-all
duration-700
"

style={{

width:`${severityPercentage.low}%`

}}

/>


</div>


</div>





</div>


</div>










{/* SECURITY POSTURE */}



<div className="
bg-[#111827]
border
border-slate-800
rounded-3xl
p-6
">





<h2 className="
text-xl
font-bold
text-white
">

Security Posture

</h2>



<p className="
text-slate-400
text-sm
mt-1
">

Current environment health

</p>








<div className="
grid
grid-cols-2
gap-5
mt-8
">





<div className="
bg-[#020617]
rounded-2xl
p-5
border
border-slate-800
">


<div className="
flex
items-center
gap-3
">


<ShieldCheck

className="text-emerald-400"

/>


<p className="
text-slate-400
text-sm
">

Resolved

</p>


</div>


<h3 className="
text-white
text-3xl
font-bold
mt-4
">

{
alerts.filter(
a=>a.status==="resolved"
).length
}

</h3>


</div>







<div className="
bg-[#020617]
rounded-2xl
p-5
border
border-slate-800
">


<div className="
flex
items-center
gap-3
">


<AlertCircle

className="text-red-400"

/>


<p className="
text-slate-400
text-sm
">

Active

</p>


</div>


<h3 className="
text-white
text-3xl
font-bold
mt-4
">

{stats.open}

</h3>


</div>







<div className="
bg-[#020617]
rounded-2xl
p-5
border
border-slate-800
">


<div className="
flex
items-center
gap-3
">


<Target

className="text-cyan-400"

/>


<p className="
text-slate-400
text-sm
">

Accuracy

</p>


</div>


<h3 className="
text-white
text-3xl
font-bold
mt-4
">

98%

</h3>


</div>







<div className="
bg-[#020617]
rounded-2xl
p-5
border
border-slate-800
">


<div className="
flex
items-center
gap-3
">


<TrendingUp

className="text-purple-400"

/>


<p className="
text-slate-400
text-sm
">

Detection

</p>


</div>


<h3 className="
text-white
text-3xl
font-bold
mt-4
">

AI

</h3>


</div>




</div>






</div>





</section>
{/* ======================================
    THREAT INVESTIGATION COMMAND CENTER
====================================== */}


<section className="
mt-8
bg-[#111827]
border
border-slate-800
rounded-3xl
p-6
">





<div className="
flex
flex-col
xl:flex-row
justify-between
gap-6
">






{/* TITLE */}



<div>


<div className="
flex
items-center
gap-3
">


<div className="
w-12
h-12
rounded-2xl
bg-cyan-500/10
border
border-cyan-500/20
flex
items-center
justify-center
">


<Target

className="text-cyan-400"

size={26}

/>


</div>





<div>


<h2 className="
text-2xl
font-bold
text-white
">

Threat Investigation Console

</h2>


<p className="
text-slate-400
text-sm
mt-1
">

Search and analyze security incidents

</p>



</div>


</div>



</div>









{/* CONTROLS */}


<div className="
flex
flex-wrap
gap-3
">





{/* SORT */}


<div className="
relative
">


<select

value={sort}

onChange={(e)=>setSort(e.target.value)}

className="
appearance-none
bg-[#020617]
border
border-slate-700
text-white
rounded-xl
px-5
py-3
pr-10
outline-none
"

>


<option value="latest">

Latest Threats

</option>


<option value="risk">

Highest Risk

</option>


</select>



<ChevronDown

size={18}

className="
absolute
right-3
top-3.5
text-slate-400
pointer-events-none
"

/>


</div>









{/* SEVERITY */}



<div className="
relative
">


<select

value={severity}

onChange={(e)=>setSeverity(e.target.value)}

className="
appearance-none
bg-[#020617]
border
border-slate-700
text-white
rounded-xl
px-5
py-3
pr-10
outline-none
"

>


<option value="all">

All Severity

</option>


<option value="critical">

Critical

</option>


<option value="high">

High

</option>


<option value="medium">

Medium

</option>


<option value="low">

Low

</option>



</select>



<ChevronDown

size={18}

className="
absolute
right-3
top-3.5
text-slate-400
pointer-events-none
"

/>


</div>








{/* STATUS */}




<div className="
relative
">


<select

value={status}

onChange={(e)=>setStatus(e.target.value)}

className="
appearance-none
bg-[#020617]
border
border-slate-700
text-white
rounded-xl
px-5
py-3
pr-10
outline-none
"

>


<option value="all">

All Status

</option>


<option value="open">

Open

</option>


<option value="investigating">

Investigating

</option>


<option value="resolved">

Resolved

</option>



</select>



<ChevronDown

size={18}

className="
absolute
right-3
top-3.5
text-slate-400
pointer-events-none
"

/>


</div>





</div>




</div>









{/* SEARCH BOX */}



<div className="
mt-6
flex
items-center
gap-4
bg-[#020617]
border
border-slate-700
rounded-2xl
px-5
">


<Search

className="text-cyan-400"

size={22}

/>



<input

value={search}

onChange={(e)=>setSearch(e.target.value)}

placeholder="
Search threat name, attack type, description...
"

className="
flex-1
bg-transparent
outline-none
text-white
py-4
placeholder:text-slate-500
"

/>



{
search &&

<button

onClick={()=>setSearch("")}

className="
text-slate-400
hover:text-white
"

>

<X size={20}/>

</button>

}



</div>









{/* ACTIVE FILTERS */}



<div className="
flex
flex-wrap
gap-3
mt-5
">





<div className="
px-4
py-2
rounded-full
bg-cyan-500/10
border
border-cyan-500/20
text-cyan-400
text-sm
">


{filteredAlerts.length}

Threats Found


</div>








{
severity !== "all" &&

<button

onClick={()=>setSeverity("all")}

className="
px-4
py-2
rounded-full
bg-red-500/10
border
border-red-500/20
text-red-400
text-sm
"

>


Severity:

{" "}

{severity}

×

</button>


}









{
status !== "all" &&

<button

onClick={()=>setStatus("all")}

className="
px-4
py-2
rounded-full
bg-yellow-500/10
border
border-yellow-500/20
text-yellow-400
text-sm
"

>


Status:

{" "}

{status}

×

</button>


}




</div>






</section>
{/* ======================================
    ADVANCED LIVE THREAT FEED
====================================== */}


<section className="
mt-8
grid
xl:grid-cols-3
gap-6
">





{/* LEFT THREAT STREAM */}



<div className="
xl:col-span-2
bg-[#111827]
border
border-slate-800
rounded-3xl
p-6
">





<div className="
flex
justify-between
items-center
mb-7
">


<div className="
flex
items-center
gap-3
">


<div className="
w-12
h-12
rounded-2xl
bg-red-500/10
border
border-red-500/20
flex
items-center
justify-center
">


<Zap

className="text-red-400"

size={26}

/>


</div>





<div>


<h2 className="
text-2xl
font-bold
text-white
">

Live Threat Feed

</h2>


<p className="
text-slate-400
text-sm
">

Real-time security detections

</p>


</div>



</div>








<div className="
flex
items-center
gap-2
px-4
py-2
rounded-full
bg-red-500/10
border
border-red-500/20
">


<span className="
w-2
h-2
rounded-full
bg-red-400
animate-pulse
"/>


<span className="
text-red-400
text-sm
font-semibold
">

LIVE

</span>


</div>





</div>









{loading ? (


<div className="
space-y-5
">


{
[1,2,3].map(i=>(

<div
key={i}
className="
h-40
rounded-3xl
bg-slate-800/50
animate-pulse
"

/>

))
}


</div>


)

:

filteredAlerts.length === 0 ? (


<div className="
py-20
text-center
">


<ShieldCheck

className="
mx-auto
text-emerald-400
"

size={45}

/>


<h3 className="
text-white
text-xl
font-bold
mt-5
">

No Active Threats

</h3>


<p className="
text-slate-500
mt-2
">

Your environment is currently clean.

</p>


</div>


)

:

(



<div className="
space-y-5
max-h-[750px]
overflow-y-auto
pr-2
">



{
filteredAlerts.map((alert)=>(



<div

key={alert.id}

onClick={()=>{

setSelectedAlert(alert);

setShowDetails(true);

}}


className="
group
relative
bg-[#020617]
border
border-slate-800
rounded-3xl
p-6
cursor-pointer
hover:border-cyan-500/50
hover:-translate-y-1
hover:shadow-xl
hover:shadow-cyan-500/10
transition-all
duration-300
"

>









{/* TOP */}



<div className="
flex
justify-between
gap-5
">





<div className="
flex
gap-4
">


<div className={`

w-14
h-14
rounded-2xl
flex
items-center
justify-center
border

${

severityStyles[
alert.severity
]

}

`}>


<AlertTriangle

size={28}

/>


</div>








<div>


<h3 className="
text-white
font-bold
text-lg
group-hover:text-cyan-400
transition
">

{alert.title}

</h3>



<p className="
text-slate-400
mt-2
text-sm
line-clamp-2
">

{alert.description}

</p>



</div>




</div>








<span className={`

h-fit
px-4
py-2
rounded-full
border
text-xs
font-bold
uppercase

${

severityStyles[
alert.severity
]

}

`}>

{alert.severity}


</span>



</div>









{/* METRICS */}



<div className="
grid
md:grid-cols-4
gap-4
mt-6
">





<div className="
bg-[#111827]
rounded-2xl
p-4
">


<p className="
text-xs
text-slate-500
">

Risk Score

</p>


<h4 className="
text-white
text-2xl
font-bold
mt-2
">

{alert.risk_score}

<span className="
text-slate-500
text-sm
">

/100

</span>


</h4>


</div>







<div className="
bg-[#111827]
rounded-2xl
p-4
">


<p className="
text-xs
text-slate-500
">

Status

</p>


<h4 className="
text-white
mt-3
uppercase
text-sm
">

{alert.status}

</h4>


</div>







<div className="
bg-[#111827]
rounded-2xl
p-4
">


<p className="
text-xs
text-slate-500
">

Log Reference

</p>


<h4 className="
text-white
mt-3
">

#{alert.security_log_id}

</h4>


</div>







<div className="
bg-[#111827]
rounded-2xl
p-4
">


<p className="
text-xs
text-slate-500
">

Detected

</p>


<h4 className="
text-white
text-sm
mt-3
">

{
new Date(
alert.detected_at
)
.toLocaleTimeString()
}


</h4>


</div>






</div>









{/* RISK BAR */}



<div className="
mt-6
">


<div className="
flex
justify-between
text-xs
mb-2
">


<span className="
text-slate-400
">

Threat Impact

</span>


<span className="
text-white
">

{alert.risk_score}%

</span>


</div>





<div className="
h-2
bg-slate-800
rounded-full
overflow-hidden
">


<div

className="
h-full
rounded-full
bg-gradient-to-r
from-cyan-400
to-red-500
"

style={{

width:`${alert.risk_score}%`

}}


/>


</div>



</div>








</div>


))

}



</div>



)



}



</div>

{/* ======================================
    INVESTIGATION PANEL
====================================== */}


<aside className="
bg-[#111827]
border
border-slate-800
rounded-3xl
p-6
h-fit
sticky
top-8
">





<div className="
flex
justify-between
items-center
">


<div className="
flex
items-center
gap-3
">


<div className="
w-11
h-11
rounded-2xl
bg-cyan-500/10
border
border-cyan-500/20
flex
items-center
justify-center
">


<Eye

className="text-cyan-400"

/>


</div>




<div>


<h2 className="
text-xl
font-bold
text-white
">

Investigation

</h2>


<p className="
text-slate-500
text-xs
">

Threat Analysis

</p>


</div>


</div>





{
selectedAlert &&

<button

onClick={()=>{

setSelectedAlert(null);

setShowDetails(false);

}}

className="
text-slate-400
hover:text-white
"

>

<X size={22}/>

</button>

}



</div>









{
selectedAlert ? (


<div className="
mt-6
space-y-6
">






{/* THREAT TITLE */}



<div>


<p className="
uppercase
text-xs
tracking-wider
text-slate-500
">

Threat Identity

</p>


<h3 className="
text-white
font-bold
text-xl
mt-2
">

{selectedAlert.title}

</h3>



</div>









{/* STATUS GRID */}



<div className="
grid
grid-cols-2
gap-4
">



<div className="
bg-[#020617]
rounded-2xl
p-4
">


<p className="
text-xs
text-slate-500
">

Severity

</p>



<span className={`

inline-block
mt-3
px-3
py-1
rounded-full
text-xs
uppercase
font-bold
border

${

severityStyles[
selectedAlert.severity
]

}

`}>

{selectedAlert.severity}

</span>


</div>







<div className="
bg-[#020617]
rounded-2xl
p-4
">


<p className="
text-xs
text-slate-500
">

Status

</p>



<span className={`

inline-block
mt-3
px-3
py-1
rounded-full
text-xs
uppercase
font-bold

${

statusStyles[
selectedAlert.status
] ||
"text-white"

}

`}>

{selectedAlert.status}

</span>


</div>




</div>









{/* RISK ANALYSIS */}



<div className="
bg-[#020617]
rounded-2xl
p-5
">


<div className="
flex
justify-between
">


<p className="
text-slate-400
">

Risk Assessment

</p>



<span className="
text-white
font-bold
">

{selectedAlert.risk_score}/100

</span>


</div>





<div className="
mt-4
h-3
rounded-full
bg-slate-800
overflow-hidden
">


<div

className="
h-full
rounded-full
bg-gradient-to-r
from-cyan-400
via-yellow-400
to-red-500
"

style={{

width:
`${selectedAlert.risk_score}%`

}}


/>


</div>


</div>









{/* DETECTION REASON */}



<div>


<p className="
text-xs
uppercase
tracking-wider
text-slate-500
mb-3
">

Detection Reason

</p>



<div className="
bg-[#020617]
border
border-slate-800
rounded-2xl
p-4
">


<p className="
text-slate-300
text-sm
leading-relaxed
">

{

selectedAlert.detection_reason

||

selectedAlert.description

}


</p>


</div>



</div>









{/* METADATA */}



<div>


<p className="
text-xs
uppercase
tracking-wider
text-slate-500
mb-3
">

Threat Metadata

</p>




<div className="
space-y-3
">





<div className="
flex
justify-between
bg-[#020617]
rounded-xl
p-3
">


<span className="
text-slate-500
">

Alert ID

</span>


<span className="
text-white
">

#{selectedAlert.id}

</span>


</div>








<div className="
flex
justify-between
bg-[#020617]
rounded-xl
p-3
">


<span className="
text-slate-500
">

Security Log

</span>


<span className="
text-white
">

#{selectedAlert.security_log_id}

</span>


</div>







<div className="
flex
justify-between
bg-[#020617]
rounded-xl
p-3
">


<span className="
text-slate-500
">

Detected

</span>


<span className="
text-white
text-xs
">

{
new Date(
selectedAlert.detected_at
)
.toLocaleString()
}

</span>


</div>




</div>


</div>









{/* INCIDENT TIMELINE */}



<div>


<p className="
text-xs
uppercase
tracking-wider
text-slate-500
mb-4
">

Incident Timeline

</p>



<div className="
space-y-5
">





<div className="
flex
gap-3
">


<div className="
w-3
h-3
rounded-full
bg-red-400
mt-1
"/>


<div>


<p className="
text-white
text-sm
">

Threat Detected

</p>


<p className="
text-slate-500
text-xs
">

Security engine generated alert

</p>


</div>


</div>









<div className="
flex
gap-3
">


<div className="
w-3
h-3
rounded-full
bg-yellow-400
mt-1
"/>


<div>


<p className="
text-white
text-sm
">

Investigation Started

</p>


<p className="
text-slate-500
text-xs
">

Awaiting analyst decision

</p>


</div>


</div>







</div>



</div>









{/* ACTION BUTTONS */}



<div className="
grid
grid-cols-2
gap-3
">



<button
onClick={() => {
  console.log("REAL BUTTON CLICKED");
  handleStatusUpdate("investigating");
}}
className="
bg-cyan-500
hover:bg-cyan-400
text-black
font-bold
rounded-xl
py-3
transition
"
>
Investigate
</button>





<button
onClick={() =>
  handleStatusUpdate("resolved")
}
className="
bg-slate-800
hover:bg-slate-700
text-white
rounded-xl
py-3
transition
">

Resolve

</button>



</div>






</div>



)

:

(


<div className="
py-20
text-center
">


<ShieldCheck

className="
mx-auto
text-slate-500
"

size={45}

/>


<p className="
text-slate-400
mt-5
">

Select a threat to begin analysis

</p>


</div>


)



}




</aside>

</section>

{/* ======================================
    SECURITY ACTIVITY TIMELINE
====================================== */}


<section className="
mt-8
grid
xl:grid-cols-3
gap-6
">





{/* TIMELINE */}



<div className="
xl:col-span-2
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
mb-7
">


<div className="
w-11
h-11
rounded-2xl
bg-purple-500/10
border
border-purple-500/20
flex
items-center
justify-center
">


<Activity

className="text-purple-400"

/>


</div>



<div>


<h2 className="
text-xl
font-bold
text-white
">

Security Activity Timeline

</h2>



<p className="
text-slate-400
text-sm
">

Recent threat detection events

</p>


</div>


</div>









<div className="
space-y-6
">





<div className="
flex
gap-5
">


<div className="
flex
flex-col
items-center
">


<div className="
w-4
h-4
rounded-full
bg-red-400
"/>


<div className="
w-px
h-16
bg-slate-800
"/>


</div>



<div>


<h3 className="
text-white
font-semibold
">

Critical threat detected

</h3>


<p className="
text-slate-400
text-sm
mt-1
">

AI engine identified suspicious activity

</p>


<span className="
text-xs
text-slate-500
">

Just now

</span>


</div>


</div>







<div className="
flex
gap-5
">


<div className="
flex
flex-col
items-center
">


<div className="
w-4
h-4
rounded-full
bg-yellow-400
"/>


<div className="
w-px
h-16
bg-slate-800
"/>


</div>



<div>


<h3 className="
text-white
font-semibold
">

Threat analysis started

</h3>


<p className="
text-slate-400
text-sm
mt-1
">

Incident assigned for investigation

</p>


<span className="
text-xs
text-slate-500
">

2 minutes ago

</span>


</div>


</div>








<div className="
flex
gap-5
">


<div className="
w-4
h-4
rounded-full
bg-emerald-400
mt-1
"/>



<div>


<h3 className="
text-white
font-semibold
">

Security monitoring active

</h3>


<p className="
text-slate-400
text-sm
mt-1
">

All protection systems operational

</p>


<span className="
text-xs
text-slate-500
">

5 minutes ago

</span>


</div>


</div>




</div>




</div>









{/* RESPONSE CENTER */}



<div className="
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
">


<div className="
w-11
h-11
rounded-2xl
bg-cyan-500/10
flex
items-center
justify-center
">


<Target

className="text-cyan-400"

/>


</div>





<div>


<h2 className="
text-xl
font-bold
text-white
">

Response Center

</h2>


<p className="
text-slate-400
text-sm
">

Recommended actions

</p>


</div>


</div>









<div className="
mt-6
space-y-4
">





<div className="
bg-[#020617]
rounded-2xl
p-4
border
border-slate-800
">


<div className="
flex
items-center
gap-3
">


<ShieldAlert

className="text-red-400"

/>


<div>


<p className="
text-white
font-semibold
">

Contain Threat

</p>


<p className="
text-slate-500
text-xs
">

Block malicious activity

</p>


</div>


</div>


</div>









<div className="
bg-[#020617]
rounded-2xl
p-4
border
border-slate-800
">


<div className="
flex
items-center
gap-3
">


<Database

className="text-cyan-400"

/>


<div>


<p className="
text-white
font-semibold
">

Collect Evidence

</p>


<p className="
text-slate-500
text-xs
">

Preserve security logs

</p>


</div>


</div>


</div>









<div className="
bg-[#020617]
rounded-2xl
p-4
border
border-slate-800
">


<div className="
flex
items-center
gap-3
">


<CheckCircle

className="text-emerald-400"

/>


<div>


<p className="
text-white
font-semibold
">

Close Incident

</p>


<p className="
text-slate-500
text-xs
">

Mark resolved after review

</p>


</div>


</div>


</div>






</div>



</div>






</section>
{/* ======================================
    FOOTER STATUS PANEL
====================================== */}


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
grid
md:grid-cols-3
gap-6
">





<div className="
bg-[#020617]
rounded-2xl
p-5
border
border-slate-800
">


<div className="
flex
items-center
gap-3
">


<Server

className="text-cyan-400"

/>


<p className="
text-slate-400
">

Infrastructure

</p>


</div>



<h3 className="
text-white
text-2xl
font-bold
mt-4
">

Healthy

</h3>



<p className="
text-emerald-400
text-sm
mt-2
">

All systems operational

</p>


</div>









<div className="
bg-[#020617]
rounded-2xl
p-5
border
border-slate-800
">


<div className="
flex
items-center
gap-3
">


<Globe

className="text-purple-400"

/>


<p className="
text-slate-400
">

Network Monitoring

</p>


</div>



<h3 className="
text-white
text-2xl
font-bold
mt-4
">

Active

</h3>



<p className="
text-cyan-400
text-sm
mt-2
">

Continuous scanning enabled

</p>


</div>









<div className="
bg-[#020617]
rounded-2xl
p-5
border
border-slate-800
">


<div className="
flex
items-center
gap-3
">


<ShieldCheck

className="text-emerald-400"

/>


<p className="
text-slate-400
">

Security Engine

</p>


</div>



<h3 className="
text-white
text-2xl
font-bold
mt-4
">

AI Protected

</h3>



<p className="
text-emerald-400
text-sm
mt-2
">

Detection engine online

</p>


</div>




</div>


</section>





</main>

</div>


);

}