import React from "react";
import { CheckCircle2, CircleAlert, X } from "lucide-react";

export default function Toast({ message, type = "success", onDismiss }) {
  if (!message) return null;

  const isError = type === "error";
  const Icon = isError ? CircleAlert : CheckCircle2;

  return (
    <div
      aria-live={isError ? "assertive" : "polite"}
      className={`fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm shadow-xl ${
        isError
          ? "border-rose-200 bg-white text-rose-800"
          : "border-emerald-200 bg-white text-emerald-800"
      }`}
      role={isError ? "alert" : "status"}
    >
      <Icon
        aria-hidden="true"
        className={`mt-0.5 size-4 shrink-0 ${
          isError ? "text-rose-500" : "text-emerald-500"
        }`}
      />
      <p className="pr-2 leading-5">{message}</p>
      <button
        aria-label="Dismiss notification"
        className="ml-auto rounded p-0.5 opacity-60 transition hover:bg-slate-100 hover:opacity-100"
        onClick={onDismiss}
        type="button"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
