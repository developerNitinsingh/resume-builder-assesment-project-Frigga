import React, { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import api from "./api/axios.js";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import Optimizer from "./pages/Optimizer.jsx";
import Register from "./pages/Register.jsx";
import ResumeEditor from "./pages/ResumeEditor.jsx";

function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center">
        <span className="text-sm font-medium text-slate-500">
          Loading your workspace...
        </span>
      </main>
    );
  }

  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  const [backendWaking, setBackendWaking] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) setBackendWaking(true);
    }, 3000);

    api
      .get("/health")
      .catch((error) => {
        if (active) {
          console.warn("Backend health check failed:", error.message);
        }
      })
      .finally(() => {
        window.clearTimeout(timer);
        if (active) setBackendWaking(false);
      });

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <AuthProvider>
      {backendWaking && (
        <div
          aria-live="polite"
          className="sticky top-0 z-[60] border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm font-medium text-amber-900"
          role="status"
        >
          Waking up backend server (free-tier cold start — ~45s)...
        </div>
      )}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <Register />
              </GuestRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/editor/:id"
            element={
              <ProtectedRoute>
                <ResumeEditor />
              </ProtectedRoute>
            }
          />
          <Route
            path="/optimizer"
            element={
              <ProtectedRoute>
                <Optimizer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/optimizer/:id"
            element={
              <ProtectedRoute>
                <Optimizer />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
