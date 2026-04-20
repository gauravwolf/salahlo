import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Upload,
  Settings,
  LogOut
} from "lucide-react";


export default function Layout({ children }) {
  const location = useLocation();

  let user = null;
  try {
    const data = localStorage.getItem("user");
    if (data && data !== "undefined") {
      user = JSON.parse(data);
    }
  } catch {
    localStorage.removeItem("user");
  }

  const logout = () => {
    localStorage.clear();
    window.location.reload();
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex h-screen">

      {/* SIDEBAR */}
      <div className="w-64 bg-gray-900 text-white p-5 flex flex-col">

        <h2 className="text-2xl font-bold mb-8">🚀 Salahlo</h2>

        <nav className="flex-1 space-y-2">

          <Link
            to="/"
            className={`flex items-center gap-3 p-3 rounded-lg transition ${
              isActive("/") ? "bg-blue-600" : "hover:bg-gray-700"
            }`}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </Link>

          {user?.role !== "client" && (
            <Link
              to="/upload"
              className={`flex items-center gap-3 p-3 rounded-lg transition ${
                isActive("/upload") ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <Upload size={18} />
              Upload
            </Link>
          )}

          {user?.role === "admin" && (
            <Link
              to="/rules"
              className={`flex items-center gap-3 p-3 rounded-lg transition ${
                isActive("/rules") ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <Settings size={18} />
              Rules
            </Link>
          )}

        </nav>

        {/* USER INFO */}
        {user && (
          <div className="mb-4 text-sm opacity-70">
            {user.name}
          </div>
        )}

        {/* LOGOUT */}
        <button
          onClick={logout}
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 p-3 rounded-lg transition"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>

      {/* MAIN */}
      <div className="flex-1 bg-gray-100 p-6 overflow-auto">
        {children}
      </div>

    </div>
  );
}