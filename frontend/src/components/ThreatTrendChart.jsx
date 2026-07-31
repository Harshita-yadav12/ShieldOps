import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";

import { Line } from "react-chartjs-2";
import {
  TrendingUp,
  ShieldAlert,
} from "lucide-react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

export default function ThreatTrendChart({ trend = [] }) {
  const chartData = {
    labels: trend.map((item) => item.date),

    datasets: [
      {
        label: "Threat Alerts",
        data: trend.map((item) => item.alerts),
        borderColor: "#06B6D4",
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;

          if (!chartArea) return null;

          const gradient = ctx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom
          );

          gradient.addColorStop(0, "rgba(6,182,212,0.45)");
          gradient.addColorStop(1, "rgba(6,182,212,0)");

          return gradient;
        },
        pointRadius: 4,
        pointHoverRadius: 7,
        pointBackgroundColor: "#06B6D4",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        borderWidth: 3,
        fill: true,
        tension: 0.45,
      },

      {
        label: "Security Logs",
        data: trend.map((item) => item.logs),
        borderColor: "#22C55E",
        borderWidth: 2.5,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: "#22C55E",
        fill: false,
        tension: 0.45,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,

    interaction: {
      intersect: false,
      mode: "index",
    },

    plugins: {
      legend: {
        position: "top",

        labels: {
          color: "#CBD5E1",
          usePointStyle: true,
          pointStyle: "circle",
          padding: 24,
          font: {
            size: 13,
            weight: "600",
          },
        },
      },

      tooltip: {
        backgroundColor: "#0F172A",
        borderColor: "#334155",
        borderWidth: 1,
        titleColor: "#fff",
        bodyColor: "#CBD5E1",
        padding: 14,
        displayColors: true,
      },
    },

    scales: {
      x: {
        ticks: {
          color: "#94A3B8",
        },

        grid: {
          color: "rgba(30,41,59,.5)",
          drawBorder: false,
        },
      },

      y: {
        beginAtZero: true,

        ticks: {
          color: "#94A3B8",
        },

        grid: {
          color: "rgba(30,41,59,.5)",
          drawBorder: false,
        },
      },
    },
  };

  const totalAlerts = trend.reduce(
    (sum, item) => sum + item.alerts,
    0
  );

  const totalLogs = trend.reduce(
    (sum, item) => sum + item.logs,
    0
  );

  return (
    <div className="rounded-3xl border border-slate-800 bg-[#0F172A]">

      {/* Header */}

      <div className="flex items-center justify-between border-b border-slate-800 px-7 py-6">

        <div>

          <h2 className="text-2xl font-bold text-white">
            Threat Activity
          </h2>

          <p className="mt-1 text-slate-400">
            Security events detected over time
          </p>

        </div>

        <div className="flex gap-4">

          <div className="rounded-2xl bg-[#111827] px-5 py-3">

            <div className="flex items-center gap-2 text-cyan-400">

              <ShieldAlert size={18} />

              <span className="text-xs uppercase tracking-wider">
                Alerts
              </span>

            </div>

            <h3 className="mt-2 text-2xl font-bold text-white">
              {totalAlerts}
            </h3>

          </div>

          <div className="rounded-2xl bg-[#111827] px-5 py-3">

            <div className="flex items-center gap-2 text-emerald-400">

              <TrendingUp size={18} />

              <span className="text-xs uppercase tracking-wider">
                Logs
              </span>

            </div>

            <h3 className="mt-2 text-2xl font-bold text-white">
              {totalLogs}
            </h3>

          </div>

        </div>

      </div>

      {/* Chart */}

      <div className="h-[360px] p-6">

        <Line
          data={chartData}
          options={options}
        />

      </div>

    </div>
  );
}