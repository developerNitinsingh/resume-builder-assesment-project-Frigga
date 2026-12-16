import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  CircleAlert,
  LoaderCircle,
  Search,
  Sparkles,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios.js";
import Navbar from "../components/Navbar.jsx";
import Toast from "../components/Toast.jsx";
import getApiErrorMessage from "../utils/getApiErrorMessage.js";

const getScoreTone = (score) => {
  if (score < 50) {
    return {
      label: "Needs work",
      stroke: "stroke-rose-500",
      text: "text-rose-600",
      background: "bg-rose-50",
    };
  }
  if (score < 75) {
    return {
      label: "Getting there",
      stroke: "stroke-amber-500",
      text: "text-amber-600",
      background: "bg-amber-50",
    };
  }
  return {
    label: "Strong match",
    stroke: "stroke-emerald-500",
    text: "text-emerald-600",
    background: "bg-emerald-50",
  };
};

function ScoreGauge({ score }) {
  const tone = getScoreTone(score);
  const circumference = 2 * Math.PI * 43;
  const offset = circumference * (1 - score / 100);

  return (
    <div className="flex items-center gap-5">
      <div className="relative size-28 shrink-0">
        <svg
          aria-label={`ATS match score: ${score} out of 100`}
          className="-rotate-90"
          role="img"
          viewBox="0 0 100 100"
        >
          <circle
            className="stroke-slate-100"
            cx="50"
            cy="50"
            fill="none"
            r="43"
            strokeWidth="9"
          />
          <circle
            className={`${tone.stroke} transition-all duration-700`}
            cx="50"
            cy="50"
            fill="none"
            r="43"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            strokeWidth="9"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-bold tracking-tight ${tone.text}`}>
            {score}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            out of 100
          </span>
        </div>
      </div>
      <div>
        <span
          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${tone.background} ${tone.text}`}
        >
          {tone.label}
        </span>
        <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
          Use this score as a guide. Keep every detail accurate to your
          experience.
        </p>
      </div>
    </div>
  );
}

function KeywordList({ title, keywords, tone, emptyMessage }) {
  const chipTone =
    tone === "matched"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-amber-200 bg-amber-50 text-amber-800";

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <span className="text-xs font-medium text-slate-400">
          {keywords.length}
        </span>
      </div>
      {keywords.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">{emptyMessage}</p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {keywords.map((keyword) => (
            <li
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${chipTone}`}
              key={keyword}
            >
              {keyword}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Optimizer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(id || "");
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [resumeLoadError, setResumeLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;

    const loadResumes = async () => {
      setLoadingResumes(true);
      setResumeLoadError("");
      setErrorMessage("");

      try {
        const { data } = await api.get("/resumes");
        if (!Array.isArray(data.resumes)) {
          throw new Error("The server returned an invalid resume list.");
        }
        if (!active) return;

        setResumes(data.resumes);
        const selected = id
          ? data.resumes.find((resume) => resume._id === id)
          : data.resumes[0];

        if (selected) {
          setSelectedResumeId(selected._id);
        } else if (id) {
          setSelectedResumeId("");
          setErrorMessage("That resume could not be found in your account.");
        } else {
          setSelectedResumeId("");
        }
      } catch (error) {
        if (active) setResumeLoadError(getApiErrorMessage(error));
      } finally {
        if (active) setLoadingResumes(false);
      }
    };

    void loadResumes();
    return () => {
      active = false;
    };
  }, [id, navigate, reloadKey]);

  const selectedResume = useMemo(
    () => resumes.find((resume) => resume._id === selectedResumeId),
    [resumes, selectedResumeId]
  );

  const selectResume = (resumeId) => {
    setSelectedResumeId(resumeId);
    setAnalysis(null);
    setJobDescription("");
    setErrorMessage("");
    setFeedback(null);
    if (resumeId) navigate(`/optimizer/${resumeId}`, { replace: true });
  };

  const analyzeResume = async (event) => {
    event.preventDefault();
    if (!selectedResume) {
      setErrorMessage("Choose a resume before starting the analysis.");
      return;
    }

    setAnalyzing(true);
    setAnalysis(null);
    setErrorMessage("");
    setFeedback(null);

    try {
      const { data } = await api.post(
        `/resumes/${selectedResume._id}/optimize`,
        { jobDescription: jobDescription.trim() }
      );

      if (
        !Number.isFinite(data.matchScore) ||
        data.matchScore < 0 ||
        data.matchScore > 100 ||
        !Array.isArray(data.matchedKeywords) ||
        !Array.isArray(data.missingKeywords) ||
        !Array.isArray(data.suggestions)
      ) {
        throw new Error("The server returned an invalid analysis.");
      }

      setAnalysis(data);
      setResumes((current) =>
        current.map((resume) =>
          resume._id === selectedResume._id
            ? { ...resume, lastAtsScore: data.matchScore }
            : resume
        )
      );
      setFeedback({
        type: "success",
        message: "Analysis complete. Your ATS score has been saved.",
      });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <div className="no-print">
        <Navbar />
      </div>
      <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-700"
          to="/dashboard"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to dashboard
        </Link>

        <div className="mt-6 max-w-3xl">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
            <Sparkles aria-hidden="true" className="size-4" />
            Resume insights
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Optimize for a job description
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Compare a saved resume with a target role and get practical,
            keyword-focused suggestions.
          </p>
        </div>

        {errorMessage && (
          <div
            aria-live="assertive"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800"
            role="alert"
          >
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <p>{errorMessage}</p>
          </div>
        )}

        {loadingResumes ? (
          <div className="mt-10 flex min-h-48 items-center justify-center gap-3 text-sm font-medium text-slate-500">
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
            Loading your resumes...
          </div>
        ) : resumeLoadError ? (
          <div
            aria-live="assertive"
            className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-6 text-sm text-rose-800"
            role="alert"
          >
            <p>{resumeLoadError}</p>
            <button
              className="mt-4 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-rose-800 shadow-sm transition hover:bg-rose-100"
              onClick={() => setReloadKey((current) => current + 1)}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : resumes.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <Search
              aria-hidden="true"
              className="mx-auto size-7 text-slate-300"
            />
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              Create a resume before analyzing a role
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Your saved resumes will be available here.
            </p>
            <Link
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              to="/dashboard"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Go to dashboard
            </Link>
          </section>
        ) : (
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-7">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-800">
                  Resume to analyze
                </span>
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  disabled={loadingResumes}
                  onChange={(event) => selectResume(event.target.value)}
                  value={selectedResumeId}
                >
                  <option value="" disabled>
                    Select a resume
                  </option>
                  {resumes.map((resume) => (
                    <option key={resume._id} value={resume._id}>
                      {resume.title || "Untitled Resume"}
                    </option>
                  ))}
                </select>
              </label>

              {selectedResume && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {selectedResume.title || "Untitled Resume"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Current ATS score: {selectedResume.lastAtsScore ?? 0}/100
                    </p>
                  </div>
                  <Link
                    className="shrink-0 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    to={`/editor/${selectedResume._id}`}
                  >
                    Edit resume
                  </Link>
                </div>
              )}

              <form className="mt-6" onSubmit={analyzeResume}>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-800">
                    Target job description
                  </span>
                  <textarea
                    className="min-h-64 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                    onChange={(event) =>
                      setJobDescription(event.target.value)
                    }
                    placeholder="Paste the responsibilities, qualifications, and skills for the role..."
                    value={jobDescription}
                  />
                </label>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  A blank description will be rejected with a clear validation
                  message.
                </p>
                <button
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={analyzing || !selectedResume}
                  type="submit"
                >
                  {analyzing ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                  ) : (
                    <Sparkles aria-hidden="true" className="size-4" />
                  )}
                  {analyzing ? "Analyzing resume..." : "Analyze Resume"}
                </button>
              </form>
            </section>

            <section
              aria-live="polite"
              className="min-h-80 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-7"
            >
              {!analysis ? (
                <div className="flex min-h-64 flex-col items-center justify-center text-center">
                  <span className="grid size-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <Search aria-hidden="true" className="size-6" />
                  </span>
                  <h2 className="mt-4 text-base font-semibold text-slate-900">
                    Your analysis will appear here
                  </h2>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Choose a resume and paste a job description to see the
                    match score, keywords, and next steps.
                  </p>
                </div>
              ) : (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
                        Match overview
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-slate-900">
                        {selectedResume?.title || "Resume analysis"}
                      </h2>
                    </div>
                    <ScoreGauge score={analysis.matchScore} />
                  </div>

                  <div className="grid gap-6 py-6 sm:grid-cols-2">
                    <KeywordList
                      emptyMessage="No matching keywords found yet."
                      keywords={analysis.matchedKeywords}
                      title="Matched keywords"
                      tone="matched"
                    />
                    <KeywordList
                      emptyMessage="No missing keywords detected."
                      keywords={analysis.missingKeywords}
                      title="Keywords to consider"
                      tone="missing"
                    />
                  </div>

                  <section className="border-t border-slate-100 pt-5">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Recommended next steps
                    </h3>
                    {analysis.suggestions.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">
                        No suggestions right now. Your resume covers the
                        analyzed criteria.
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-3">
                        {analysis.suggestions.map((suggestion) => (
                          <li
                            className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                            key={suggestion}
                          >
                            <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-amber-50 text-amber-700">
                              <Check
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            </span>
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
      <Toast
        message={feedback?.message}
        onDismiss={() => setFeedback(null)}
        type={feedback?.type}
      />
    </div>
  );
}
