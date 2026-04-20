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

  // 🔐 SAFE USER
  let user = null;
  try {
    const data = localStorage.getItem("user");
    if (data && data !== "undefined") {
      user = JSON.parse(data);
    }
  } catch {
    localStorage.removeItem("user");
  }

  // 📊 FETCH STATS
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/analytics");
        setStats(res.data);
      } catch (err) {
        console.error("Analytics error:", err);
      }
    };
    fetchStats();
  }, []);

  // 🔥 SOCKET (FIXED)
  useEffect(() => {
    const socket = io("https://salahlo.onrender.com", {
      transports: ["websocket"]
    });

    // ✅ SUCCESS EVENT
    socket.on("lead_done", (data) => {
      const cleanData = {
        name: data?.name || data?.lead?.name || "Unknown",
        status: data?.status || "failed"
      };

      setLogs((prev) => [...prev, cleanData]);

      setStats((prev) => ({
        ...prev,
        total: prev.total + 1,
        success:
          cleanData.status === "success"
            ? prev.success + 1
            : prev.success,
        failed:
          cleanData.status === "failed"
            ? prev.failed + 1
            : prev.failed
      }));
    });

    // ❌ FAILED EVENT
    socket.on("lead_failed", (data) => {
      const cleanData = {
        name: data?.name || "Unknown",
        status: "failed"
      };

      setLogs((prev) => [...prev, cleanData]);

      setStats((prev) => ({
        ...prev,
        total: prev.total + 1,
        failed: prev.failed + 1
      }));
    });

    return () => socket.disconnect();
  }, []);

  // 🔍 FILTER
  const filteredLogs = logs.filter((log) => {
    return (
      (filter === "all" || log.status === filter) &&
      log.name?.toLowerCase().includes(search.toLowerCase())
    );
  });

  // 📁 EXPORT CSV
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

      <h1 className="text-3xl font-bold">🚀 Dashboard</h1>

      {/* PLAN */}
      {user && (
        <div className="bg-yellow-100 p-4 rounded-lg shadow">
          Plan: <b>{user.plan}</b> | Usage: {user.leadsUsed}/{user.leadLimit}
        </div>
      )}

      {/* LIMIT WARNING */}
      {user && user.leadsUsed >= user.leadLimit && (
        <div className="bg-red-500 text-white p-4 rounded-lg shadow">
          ⚠️ Daily limit reached
        </div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-500 text-white p-6 rounded-xl shadow">
          <p>Total</p>
          <h2 className="text-2xl">{stats.total}</h2>
        </div>

        <div className="bg-green-500 text-white p-6 rounded-xl shadow">
          <p>Success</p>
          <h2 className="text-2xl">{stats.success}</h2>
        </div>

        <div className="bg-red-500 text-white p-6 rounded-xl shadow">
          <p>Failed</p>
          <h2 className="text-2xl">{stats.failed}</h2>
        </div>
      </div>

      {/* SUCCESS RATE */}
      <div className="bg-purple-500 text-white p-6 rounded-xl shadow">
        Success Rate: {stats.successRate}%
      </div>

      {/* CHART */}
      <div className="bg-white p-6 rounded-xl shadow">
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

      {/* FILTER */}
      <div className="flex gap-4">
        <select onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
        </select>

        <input
          placeholder="Search..."
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          onClick={exportCSV}
          className="bg-purple-500 text-white px-3 py-1 rounded"
        >
          Export CSV
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white p-4 rounded shadow">
        <table className="w-full">
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredLogs.map((log, i) => (
              <tr key={i}>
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