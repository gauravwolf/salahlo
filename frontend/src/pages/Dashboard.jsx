import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import api from "../services/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";

export default function Dashboard() {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [stats, setStats] = useState({
    total: 0,
    success: 0,
    failed: 0,
    successRate: 0,
    daily: [],
    topCities: [],
    topCourses: []
  });

  // SAFE USER
  let user = null;
  try {
    const data = localStorage.getItem("user");
    if (data && data !== "undefined") {
      user = JSON.parse(data);
    }
  } catch {
    localStorage.removeItem("user");
  }

  // FETCH
  useEffect(() => {
    const fetchStats = async () => {
      const res = await api.get("/analytics");
      setStats(res.data);
    };
    fetchStats();
  }, []);

  // SOCKET
  useEffect(() => {
    const socket = io("https://salahlo.onrender.com");

    socket.on("lead_done", (data) => {
      setLogs((prev) => [...prev, data]);

      setStats((prev) => ({
        ...prev,
        total: prev.total + 1,
        success: data.status === "success" ? prev.success + 1 : prev.success,
        failed: data.status === "failed" ? prev.failed + 1 : prev.failed
      }));
    });

    socket.on("lead_failed", (data) => {
      setLogs((prev) => [
        ...prev,
        { name: data.name || "Unknown", status: "failed" }
      ]);

      setStats((prev) => ({
        ...prev,
        total: prev.total + 1,
        failed: prev.failed + 1
      }));
    });

    return () => socket.disconnect();
  }, []);

  // FILTER
  const filteredLogs = logs.filter((log) => {
    return (
      (filter === "all" || log.status === filter) &&
      log.name?.toLowerCase().includes(search.toLowerCase())
    );
  });

  // CSV
  const exportCSV = () => {
    const rows = filteredLogs.map((l) => `${l.name},${l.status}`);
    const csv = "Name,Status\n" + rows.join("\n");

    const link = document.createElement("a");
    link.href = encodeURI("data:text/csv;charset=utf-8," + csv);
    link.download = "logs.csv";
    link.click();
  };

  return (
    <div className="p-6 space-y-6">

      {/* TITLE */}
      <h1 className="text-3xl font-bold">🚀 Dashboard</h1>

      {/* PLAN */}
      {user && (
        <div className="bg-yellow-100 p-4 rounded-lg shadow">
          Plan: <b>{user.plan}</b> | Usage: {user.leadsUsed}/{user.leadLimit}
        </div>
      )}

      {/* WARNING */}
      {user && user.leadsUsed >= user.leadLimit && (
        <div className="bg-red-500 text-white p-4 rounded-lg shadow">
          ⚠️ Daily limit reached
        </div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
          <p className="opacity-80">Total Leads</p>
          <h2 className="text-3xl font-bold">{stats.total}</h2>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
          <p className="opacity-80">Success</p>
          <h2 className="text-3xl font-bold">{stats.success}</h2>
        </div>

        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-xl shadow-lg">
          <p className="opacity-80">Failed</p>
          <h2 className="text-3xl font-bold">{stats.failed}</h2>
        </div>

      </div>

      {/* SUCCESS RATE */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white p-6 rounded-xl shadow-lg">
        <p className="opacity-80">Success Rate</p>
        <h2 className="text-3xl font-bold">{stats.successRate}%</h2>
      </div>

      {/* CHART */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="font-bold mb-4">Daily Leads</h2>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={stats.daily}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="_id" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#3b82f6" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* TOP DATA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="font-bold mb-3">Top Cities</h2>
          {stats.topCities.map((c, i) => (
            <div key={i} className="flex justify-between border-b py-1">
              <span>{c._id || "Unknown"}</span>
              <span>{c.count}</span>
            </div>
          ))}
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="font-bold mb-3">Top Courses</h2>
          {stats.topCourses.map((c, i) => (
            <div key={i} className="flex justify-between border-b py-1">
              <span>{c._id || "Unknown"}</span>
              <span>{c.count}</span>
            </div>
          ))}
        </div>

      </div>

      {/* FILTER */}
      <div className="flex flex-wrap gap-4">
        <select
          className="border px-3 py-2 rounded-lg"
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
        </select>

        <input
          className="border px-3 py-2 rounded-lg"
          placeholder="Search..."
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          onClick={exportCSV}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
        >
          Export CSV
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow p-4 overflow-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th>Name</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredLogs.map((log, i) => (
              <tr key={i} className="border-b hover:bg-gray-50">
                <td>{log.name}</td>
                <td>
                  {log.status === "success" ? "✅" : "❌"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}