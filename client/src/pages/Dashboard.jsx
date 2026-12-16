import React, { useEffect, useState } from "react";
import {
  FilePlus2,
  FileText,
  LoaderCircle,
  PencilLine,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import Navbar from "../components/Navbar.jsx";
import Toast from "../components/Toast.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import getApiErrorMessage from "../utils/getApiErrorMessage.js";

const formatDate = (value) => {
  if (!value) return "Not saved yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently updated";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [creating, setCreating] = useState(false);
  const [deletingResumeId, setDeletingResumeId] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");

    const loadResumes = async () => {
      try {
        const { data } = await api.get("/resumes");
        if (!Array.isArray(data.resumes)) {
          throw new Error("The server returned an invalid resume list.");
        }
        if (active) setResumes(data.resumes);
      } catch (error) {
        if (active) setLoadError(getApiErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadResumes();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const retryLoad = () => {
    setLoadError("");
    setLoading(true);
    setReloadKey((current) => current + 1);
  };

  const createResume = async () => {
    setCreating(true);
    setFeedback(null);

    try {
      const { data } = await api.post("/resumes", {
        title: "Untitled Resume",
      });
      if (!data.resume?._id) {
        throw new Error("The server did not return the new resume.");
      }
      navigate(`/editor/${data.resume._id}`, {
        state: { notice: "Resume created. Add your details to get started." },
      });
    } catch (error) {
      setFeedback({ type: "error", message: getApiErrorMessage(error) });
      setCreating(false);
    }
  };

  const deleteResume = async (resume) => {
    if (!window.confirm(`Delete "${resume.title}"? This cannot be undone.`)) {
      return;
    }

    setFeedback(null);
    setDeletingResumeId(resume._id);
    try {
      await api.delete(`/resumes/${resume._id}`);
      setResumes((current) =>
        current.filter((item) => item._id !== resume._id)
      );
      setFeedback({
        type: "success",
        message: `${resume.title || "Resume"} deleted.`,
      });
    } catch (error) {
      setFeedback({ type: "error", message: getApiErrorMessage(error) });
    } finally {
      setDeletingResumeId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <div className="no-print">
        <Navbar />
      </div>
      <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <section className="relative overflow-hidden rounded-[2rem] bg-indigo-950 px-7 py-8 text-white sm:px-10 sm:py-10">
          <div className="auth-grid absolute inset-0 opacity-20" />
          <div className="absolute -right-20 -top-32 size-80 rounded-full border border-white/10" />
          <div className="relative z-10 flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">
                <Sparkles
                  aria-hidden="true"
                  className="size-4 text-amber-300"
                />
                Your workspace
              </p>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Welcome, {user?.name}.
              </h1>
              <p className="mt-3 text-sm leading-6 text-indigo-100/80 sm:text-base">
                Keep your experience organized and tailor each resume to the
                opportunity ahead.
              </p>
            </div>
            <button
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-950 transition hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-70"
              disabled={creating}
              onClick={createResume}
              type="button"
            >
              {creating ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              ) : (
                <FilePlus2 aria-hidden="true" className="size-4" />
              )}
              Create New Resume
            </button>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-950">
                Your resumes
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Edit your details, check ATS alignment, and keep versions ready.
              </p>
            </div>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">
              {resumes.length} {resumes.length === 1 ? "resume" : "resumes"}
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-48 items-center justify-center gap-3 text-sm font-medium text-slate-500">
              <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
              Loading your resumes...
            </div>
          ) : loadError ? (
            <div
              aria-live="assertive"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-6 text-sm text-rose-800"
              role="alert"
            >
              <p>{loadError}</p>
              <button
                className="mt-4 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-rose-800 shadow-sm transition hover:bg-rose-100"
                onClick={retryLoad}
                type="button"
              >
                Try again
              </button>
            </div>
          ) : resumes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                <FileText aria-hidden="true" className="size-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">
                Your next opportunity starts with a first draft
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Create a resume to organize your experience and get it ready for
                your next application.
              </p>
              <button
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
                disabled={creating}
                onClick={createResume}
                type="button"
              >
                {creating ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <Plus aria-hidden="true" className="size-4" />
                )}
                Create your first resume
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {resumes.map((resume) => (
                <article
                  className="flex min-h-64 flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/40 transition hover:-translate-y-0.5 hover:shadow-md"
                  key={resume._id}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                      <FileText aria-hidden="true" className="size-5" />
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                      ATS{" "}
                      {Number.isFinite(resume.lastAtsScore)
                        ? resume.lastAtsScore
                        : 0}
                    </span>
                  </div>
                  <h3 className="mt-5 line-clamp-1 text-base font-semibold text-slate-900">
                    {resume.title || "Untitled Resume"}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Updated {formatDate(resume.updatedAt)}
                  </p>
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
                    <Link
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                      to={`/editor/${resume._id}`}
                    >
                      <PencilLine aria-hidden="true" className="size-4" />
                      Edit
                    </Link>
                    <Link
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                      to={`/optimizer/${resume._id}`}
                    >
                      <Sparkles aria-hidden="true" className="size-4" />
                      Optimize for JD
                    </Link>
                    <button
                      className="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={deletingResumeId === resume._id}
                      onClick={() => void deleteResume(resume)}
                      type="button"
                    >
                      {deletingResumeId === resume._id ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="size-4 animate-spin"
                        />
                      ) : (
                        <Trash2 aria-hidden="true" className="size-4" />
                      )}
                      {deletingResumeId === resume._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <Toast
        message={feedback?.message}
        onDismiss={() => setFeedback(null)}
        type={feedback?.type}
      />
    </div>
  );
}
