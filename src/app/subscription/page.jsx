"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Crown } from "lucide-react";

function SubscriptionContent() {
  const searchParams = useSearchParams();
  const canceled = searchParams.get("canceled");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pizzahub_user");
      if (saved) setUser(JSON.parse(saved));
    } catch {
      // ignore parse errors
    }
  }, []);

  async function handleCheckout(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user?.email || "",
          userId: user?.id || user?._id || "",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error || "Failed to start checkout session.");
        setLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch {
      setError("Network error while starting checkout.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      {canceled && (
        <div className="mb-6 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-800">
          Order canceled — continue to shop around and checkout when you&apos;re ready.
        </div>
      )}

      <div className="rounded-2xl border border-amber-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2 text-amber-600">
          <Crown className="h-6 w-6" />
          <span className="text-sm font-bold uppercase tracking-wider">
            Premium Plan
          </span>
        </div>

        <h1 className="mt-3 text-3xl font-extrabold text-stone-900">
          PizzaHub Premium Membership
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Unlock priority delivery, exclusive deals, and premium badge access.
        </p>

        <ul className="mt-6 space-y-2 text-sm text-stone-700">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Zero delivery fees on all orders
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Exclusive member-only pizza discounts
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Priority kitchen handling
          </li>
        </ul>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleCheckout} className="mt-8">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? "Redirecting to Stripe..." : "Checkout with Stripe"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function SubscriptionPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center">Loading...</div>}>
      <SubscriptionContent />
    </Suspense>
  );
}