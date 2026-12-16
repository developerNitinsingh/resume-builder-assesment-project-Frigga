import { ArrowRight, Check, Eye, EyeOff, LoaderCircle } from "lucide-react";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import getApiErrorMessage from "../utils/getApiErrorMessage.js";

export default function Register() {
  const { register, isAuthenticating, authError } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const nameValue = formData.get("name");
    const emailValue = formData.get("email");
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (typeof nameValue !== "string" || !nameValue.trim()) {
      setErrorMessage("Please enter your name.");
      return;
    }
    if (typeof emailValue !== "string" || !emailValue.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }
    if (typeof password !== "string" || password.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }
    if (typeof confirmPassword !== "string") {
      setErrorMessage("Please confirm your password.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Your passwords do not match.");
      return;
    }

    try {
      await register({
        name: nameValue.trim(),
        email: emailValue.trim().toLowerCase(),
        password,
      });
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  };

  return (
    <AuthShell
      description="Create your free account and start shaping your next move."
      eyebrow="Get started"
      footer={
        <>
          Already have an account?{" "}
          <Link
            className="font-semibold text-indigo-600 hover:text-indigo-700"
            to="/login"
          >
            Sign in
          </Link>
        </>
      }
      title="Create your account"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {(errorMessage || authError) && (
          <div
            aria-live="assertive"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            role="alert"
          >
            {errorMessage || authError}
          </div>
        )}

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Full name
          </span>
          <input
            autoComplete="name"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            name="name"
            placeholder="Jordan Lee"
            required
            type="text"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Email address
          </span>
          <input
            autoComplete="email"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            name="email"
            placeholder="you@example.com"
            required
            type="email"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Password
          </span>
          <span className="relative block">
            <input
              autoComplete="new-password"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              minLength={8}
              name="password"
              placeholder="At least 8 characters"
              required
              type={showPassword ? "text" : "password"}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 transition hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-indigo-600"
              onClick={() => setShowPassword((visible) => !visible)}
              type="button"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="size-4" />
              ) : (
                <Eye aria-hidden="true" className="size-4" />
              )}
            </button>
          </span>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Confirm password
          </span>
          <input
            autoComplete="new-password"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            minLength={8}
            name="confirmPassword"
            placeholder="Re-enter your password"
            required
            type={showPassword ? "text" : "password"}
          />
        </label>

        <p className="flex items-start gap-2 pt-1 text-xs leading-5 text-slate-500">
          <Check
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-emerald-600"
          />
          Use at least 8 characters. You can update your profile later.
        </p>

        <button
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isAuthenticating}
          type="submit"
        >
          {isAuthenticating ? (
            <>
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
              Creating account...
            </>
          ) : (
            <>
              Create account
              <ArrowRight aria-hidden="true" className="size-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
