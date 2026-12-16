import { LoaderCircle } from "lucide-react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import React from "react";

export default function ProtectedRoute({ children }) {
  const { user, loading, authError, refreshUser } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          Checking your session...
        </div>
      </main>
    );
  }

  if (authError) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-6">
        <section
          aria-live="polite"
          className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-200/50"
        >
          <h1 className="text-xl font-semibold text-slate-900">
            We couldn&apos;t verify your session
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{authError}</p>
          <button
            className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            onClick={() => void refreshUser()}
            type="button"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
