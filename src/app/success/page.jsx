"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { checkoutVerify, orderCheckoutVerify } from "@/lib/payment";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const type = searchParams.get("type");
  const orderId = searchParams.get("order_id");

  const isOrderFlow = type === "order";

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setError("Missing session_id in URL.");
      setLoading(false);
      return;
    }

    let active = true;
    const verifier = isOrderFlow
      ? orderCheckoutVerify(sessionId, orderId)
      : checkoutVerify(sessionId);

    verifier
      .then((data) => {
        if (!active) return;
        setResult(data);
        if (!data?.success) {
          setError(data?.message || "Payment verification failed.");
        } else if (!isOrderFlow) {
          try {
            const raw = localStorage.getItem("pizzahub_user");
            if (raw) {
              const parsed = JSON.parse(raw);
              localStorage.setItem(
                "pizzahub_user",
                JSON.stringify({
                  ...parsed,
                  subscriptionPlan: "premium",
                  premium: true,
                })
              );
              window.dispatchEvent(new Event("pizzahub-auth-change"));
            }
          } catch {
          
          }
        }
      })
      .catch(() => {
        if (!active) return;
        setError("Failed to verify payment with server.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionId, isOrderFlow, orderId]);

  if (loading) {
    return (
      <div className="mx-auto flex max-w-xl items-center justify-center gap-3 px-4 py-20 text-stone-700">
        <Loader2 className="h-6 w-6 animate-spin text-red-600" />
        <span className="text-sm font-semibold">
          Verifying your Stripe payment...
        </span>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-16">
      <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        {result?.success ? (
          <>
            <div className="flex items-center gap-2 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
              <h1 className="text-2xl font-extrabold text-stone-900">
                Payment Successful!
              </h1>
            </div>
            <p className="mt-3 text-sm text-stone-600">
              {result.alreadyVerified
                ? "Your payment was already verified."
                : isOrderFlow
                  ? "Your pizza order payment is verified and marked as paid."
                  : "Your subscription is verified and Premium access has been activated."}
            </p>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-7 w-7" />
              <h1 className="text-2xl font-extrabold text-stone-900">
                Verification Issue
              </h1>
            </div>
            <p className="mt-3 text-sm text-red-700">{error}</p>
          </>
        )}

        <div className="mt-6 space-y-1.5 rounded-xl bg-stone-50 p-4 text-xs text-stone-700">
          <p>
            <strong>Session ID:</strong> {sessionId || "N/A"}
          </p>
          {orderId && (
            <p>
              <strong>Order ID:</strong> {orderId}
            </p>
          )}
          <p>
            <strong>Status:</strong>{" "}
            {result?.success
              ? isOrderFlow
                ? "Order Paid"
                : "Premium Active"
              : "Pending / Failed"}
          </p>
        </div>

        <Link
          href={isOrderFlow ? "/orders" : "/dashboard"}
          className="mt-6 inline-block rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
        >
          {isOrderFlow ? "Go to My Orders" : "Go to Dashboard"}
        </Link>
      </div>
    </section>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}