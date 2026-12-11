"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LogIn,
  Mail,
  Lock,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function handleLogin(e) {
    e.preventDefault();
    setFeedback(null);

    if (!email.trim() || !password) {
      setFeedback({
        type: "error",
        message: "Please enter both email and password.",
      });
      return;
    }

    setSubmitting(true);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

    try {
      const res = await fetch(`${apiUrl}/api/auth/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.message || "Sign in failed.",
        });
      } else {
        const normalizedEmail = email.trim().toLowerCase();
        localStorage.setItem("pizzahub_token", data.token);
        localStorage.setItem(
          "pizzahub_user",
          JSON.stringify({
            email: normalizedEmail,
            name: data.name || normalizedEmail.split("@")[0],
            role: data.role || "customer",
          })
        );
        window.dispatchEvent(new Event("pizzahub-auth-change"));
        setFeedback({
          type: "success",
          message: "Signed in successfully! Redirecting to menu...",
        });
        setTimeout(() => router.push("/menu"), 700);
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Cannot reach server. Make sure pizzahub-server is running.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto flex max-w-md flex-col justify-center px-4 py-14">
      <div className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <LogIn className="h-5 w-5" />
        </div>

        <h1 className="mt-4 text-2xl font-extrabold text-stone-950">
          Sign In to PizzaHub
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Access your account to order pizzas and track deliveries.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-stone-300 py-2.5 pl-10 pr-4 text-sm text-stone-900 focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-stone-300 py-2.5 pl-10 pr-4 text-sm text-stone-900 focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>

          {feedback && (
            <div
              className={`flex items-start gap-2 rounded-xl p-3 text-sm ${
                feedback.type === "success"
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-red-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-60"
          >
            {submitting ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          New to PizzaHub?{" "}
          <Link href="/signup" className="font-bold text-red-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}