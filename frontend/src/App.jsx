import { Routes, Route, Navigate } from "react-router-dom";
import Upload from "./pages/Upload";
import Dashboard from "./pages/Dashboard";
import Rules from "./pages/Rules";
import Login from "./pages/Login";
import ClientDashboard from "./pages/ClientDashboard";
import Layout from "./components/Layout";

function App() {
  const token = localStorage.getItem("token");

  // 🔥 SAFE USER PARSE
  let user = null;
  try {
    const data = localStorage.getItem("user");
    if (data && data !== "undefined") {
      user = JSON.parse(data);
    }
  } catch {
    localStorage.removeItem("user");
  }

  // 🔐 NOT LOGGED IN
  if (!token) {
    return <Login />;
  }

  return (
    <Routes>

      {/* 🔥 CLIENT ROUTES */}
      {user?.role === "client" && (
        <>
          <Route
            path="/"
            element={
              <Layout>
                <ClientDashboard />
              </Layout>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </>
      )}

      {/* 🔥 ADMIN / MANAGER ROUTES */}
      {user?.role !== "client" && (
        <>
          <Route
            path="/"
            element={
              <Layout>
                <Dashboard />
              </Layout>
            }
          />

          <Route
            path="/upload"
            element={
              <Layout>
                <Upload />
              </Layout>
            }
          />

          {/* ADMIN ONLY */}
          {user?.role === "admin" && (
            <Route
              path="/rules"
              element={
                <Layout>
                  <Rules />
                </Layout>
              }
            />
          )}

          <Route path="*" element={<Navigate to="/" />} />
        </>
      )}

    </Routes>
  );
}

export default App;