import { useEffect, useState } from "react";
import api from "../services/api";

export default function ClientDashboard() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      const res = await api.get("/logs/my");
      setLogs(res.data);
    };

    fetch();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">My Leads</h2>

      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2">Name</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {logs.map((log, i) => (
            <tr key={i} className="border-t">
              <td className="p-2">{log.data?.name}</td>
              <td className="p-2">{log.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}