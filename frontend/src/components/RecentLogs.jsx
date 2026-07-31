import {
  ShieldCheck,
  ShieldX,
  Clock,
} from "lucide-react";


export default function RecentLogs({ logs = [] }) {

  const getStatusStyle = (action) => {
    if (action === "blocked" || action === "failed") {
      return "bg-red-500/10 text-red-400";
    }

    return "bg-emerald-500/10 text-emerald-400";
  };


  return (
    <div className="
      bg-[#0F172A]
      border border-slate-800
      rounded-3xl
      p-6
    ">


      {/* Header */}

      <div className="flex justify-between items-center mb-6">

        <div>

          <h2 className="text-2xl font-bold text-white">
            Recent Security Logs
          </h2>

          <p className="text-slate-400 mt-1">
            Latest system activity and events
          </p>

        </div>


        <button className="
          text-cyan-400
          text-sm
          hover:text-cyan-300
          transition
        ">
          View All
        </button>

      </div>



      {/* Table */}

      <div className="overflow-x-auto w-full">

        <table className="w-full">


          <thead>

            <tr className="
              text-left
              text-slate-400
              text-sm
              border-b
              border-slate-800
            ">

              <th className="pb-4">
                Time
              </th>

              <th className="pb-4">
                Event
              </th>

              <th className="pb-4">
                User
              </th>

              <th className="pb-4">
                Source IP
              </th>

              <th className="pb-4">
                Action
              </th>

            </tr>

          </thead>



          <tbody>


          {logs.map((log)=>(

            <tr
              key={log.id}
              className="
                border-b
                border-slate-800/70
                hover:bg-slate-900/50
                transition
              "
            >


              <td className="py-5 text-slate-300 text-sm">

                <div className="flex items-center gap-2">

                  <Clock size={15}/>

                  {new Date(
                    log.occurred_at
                  ).toLocaleString()}

                </div>

              </td>



              <td className="py-5">

                <p className="text-white font-medium">

                  {log.event_type}

                </p>


                <p className="text-xs text-slate-500 mt-1">

                  {log.request_path}

                </p>

              </td>




              <td className="py-5 text-slate-300">

                {log.username}

              </td>




              <td className="py-5">

                <span className="
                  bg-slate-800
                  px-3
                  py-1
                  rounded-lg
                  text-slate-300
                  text-sm
                ">

                  {log.source_ip}

                </span>

              </td>




              <td className="py-5">

                <span
                  className={`
                    flex
                    items-center
                    gap-2
                    w-fit
                    px-3
                    py-1
                    rounded-full
                    text-xs
                    font-semibold
                    ${getStatusStyle(log.action)}
                  `}
                >

                  {
                    log.action === "blocked" ||
                    log.action === "failed"
                    ?
                    <ShieldX size={14}/>
                    :
                    <ShieldCheck size={14}/>
                  }


                  {log.action.toUpperCase()}


                </span>

              </td>


            </tr>

          ))}


          </tbody>


        </table>

      </div>


    </div>
  );
}