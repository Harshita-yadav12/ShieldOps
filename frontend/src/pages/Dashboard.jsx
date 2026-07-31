import { useEffect, useState } from "react";
import {
  FileText,
  Bell,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import Header from "../layouts/Header";
import DashboardCard from "../components/DashboardCard";
import ThreatTrendChart from "../components/ThreatTrendChart";
import LiveAlerts from "../components/LiveAlerts";
import RecentLogs from "../components/RecentLogs";

import {
  getDashboardSummary,
  getRecentAlerts,
  getRecentLogs,
  getThreatTrend,
} from "../api/dashboard";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log("Loading dashboard...");

        const [
          summaryData,
          alertsData,
          trendData,
          logsData,
        ] = await Promise.all([
          getDashboardSummary(),
          getRecentAlerts(),
          getThreatTrend(30),
          getRecentLogs(),
        ]);

        console.log("Summary:", summaryData);
        console.log("Alerts:", alertsData);
        console.log("Trend:", trendData);
        console.log("Logs:", logsData);

        setSummary(summaryData);
        setAlerts(alertsData.items || alertsData.results || alertsData || []);
        setTrend(trendData.data || []);
        setLogs(logsData || []);
      } catch (error) {
        console.error("Dashboard Error:", error);

        if (error.response) {
          console.log("Status:", error.response.status);
          console.log("Response:", error.response.data);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center text-white text-xl">
        Loading...
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center text-red-400 text-xl">
        Failed to load dashboard.
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#020617]">
      <Sidebar />

      <main className="flex-1 overflow-y-auto p-8">
        <Header />

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mt-8">
          <DashboardCard
            title="Security Logs"
            value={summary.total_logs}
            icon={FileText}
            color="#2563EB"
          />

          <DashboardCard
            title="Threat Indicators"
            value={summary.active_indicators}
            icon={ShieldCheck}
            color="#059669"
          />

          <DashboardCard
            title="Total Alerts"
            value={summary.total_alerts}
            icon={Bell}
            color="#DC2626"
          />

          <DashboardCard
            title="Open Alerts"
            value={summary.open_alerts}
            icon={ShieldAlert}
            color="#EA580C"
          />
        </div>

        {/* Chart + Alerts */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mt-8">
          <div className="xl:col-span-8">
            <ThreatTrendChart trend={trend} />
          </div>

          <div className="xl:col-span-4">
            <LiveAlerts alerts={alerts} />
          </div>
        </div>

        {/* Recent Logs */}
        <div className="mt-8">
          <RecentLogs logs={logs} />
        </div>
      </main>
    </div>
  );
}