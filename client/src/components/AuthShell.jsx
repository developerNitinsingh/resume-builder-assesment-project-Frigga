import React from "react";
import { ArrowUpRight, FileText, Sparkles, Target } from "lucide-react";
import { Link } from "react-router-dom";

export default function AuthShell({
  title,
  eyebrow,
  description,
  footer,
  children,
}) {
  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-5 sm:px-8 sm:py-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link
          className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          to="/"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
            <FileText aria-hidden="true" className="size-5" />
          </span>
          <span className="text-base font-bold tracking-tight text-slate-900">
            Resume<span className="text-indigo-600">Craft</span>
          </span>
        </Link>
        <span className="hidden text-sm text-slate-500 sm:block">
          Your next chapter starts here
        </span>
      </div>

      <div className="mx-auto mt-8 grid max-w-7xl overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-xl shadow-slate-200/60 lg:mt-10 lg:min-h-[690px] lg:grid-cols-[1fr_0.92fr]">
        <section className="auth-hero relative hidden flex-col justify-between overflow-hidden bg-indigo-950 p-12 text-white lg:flex xl:p-16">
          <div className="auth-grid absolute inset-0 opacity-30" />
          <div className="absolute -right-32 top-20 size-96 rounded-full border border-white/10" />
          <div className="absolute -right-16 top-36 size-64 rounded-full border border-white/10" />
          <div className="relative z-10 flex items-center gap-2 text-sm font-semibold text-indigo-100">
            <Sparkles aria-hidden="true" className="size-4 text-amber-300" />
            Build with confidence
          </div>

          <div className="relative z-10 max-w-xl">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-indigo-200">
              A clearer path to your next role
            </p>
            <h1 className="text-5xl font-semibold leading-[1.08] tracking-tight xl:text-6xl">
              Make your experience
              <span className="text-indigo-300"> impossible to miss.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-indigo-100/80">
              Create a focused resume and make every application count with
              practical, role-specific guidance.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
              <Target
                aria-hidden="true"
                className="mb-5 size-5 text-amber-300"
              />
              <p className="text-sm font-semibold">Built for the role</p>
              <p className="mt-1 text-xs leading-5 text-indigo-100/70">
                Focus your story on what matters.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
              <ArrowUpRight
                aria-hidden="true"
                className="mb-5 size-5 text-emerald-300"
              />
              <p className="text-sm font-semibold">
                Ready for what&apos;s next
              </p>
              <p className="mt-1 text-xs leading-5 text-indigo-100/70">
                Make your next move with confidence.
              </p>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
              {eyebrow}
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {description}
            </p>
            <div className="mt-8">{children}</div>
            <p className="mt-7 text-center text-sm text-slate-500">{footer}</p>
          </div>
        </section>
      </div>
      <p className="mx-auto mt-6 max-w-7xl text-center text-xs text-slate-400">
        Your information stays yours. Build at your own pace.
      </p>
    </main>
  );
}
