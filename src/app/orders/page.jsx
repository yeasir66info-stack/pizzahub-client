"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  MapPin,
  Clock,
  LogIn,
  UtensilsCrossed,
  RefreshCw,
  CreditCard,
} from "lucide-react";
import {
  authFetch,
  clearAuthSession,
  getStoredToken,
  getStoredUser,
} from "@/lib/pizzahub-api";

function getStatusBadgeClass(status = "Pending") {
  const normalized = String(status).toLowerCase();
  if (normalized.includes("deliver") || normalized.includes("complete")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (normalized.includes("accept")) {
    return "bg-sky-50 text-sky-700 border-sky-200";
  }
  if (normalized.includes("cancel") || normalized.includes("reject")) {
    return "bg-red-50 text-red-700 border-red-200";
  }
  if (normalized.includes("prepar") || normalized.includes("cook")) {
    return "bg-amber-100 text-amber-800 border-amber-300";
  }
  return "bg-stone-100 text-stone-700 border-stone-200";
}

function getPaymentBadgeClass(paymentStatus = "unpaid") {
  return String(paymentStatus).toLowerCase() === "paid"
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : "bg-amber-50 text-amber-800 border-amber-200";
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [userInfo, setUserInfo] = useState(null);
  const [payingOrderId, setPayingOrderId] = useState(null);

  async function fetchMyOrders() {
    setLoading(true);
    setErrorMsg("");
    setUnauthorized(false);

    setUserInfo(getStoredUser());
    const token = getStoredToken();

    if (!token) {
      setUnauthorized(true);
      setLoading(false);
      return;
    }

    try {
      const res = await authFetch("/api/my-orders");

      if (res.status === 401 || res.status === 403) {
        clearAuthSession();
        setUnauthorized(true);
        setLoading(false);
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || "Failed to load orders.");
        setOrders([]);
      } else {
        const list = Array.isArray(data) ? data : data.orders || [];
        setOrders(list);
      }
    } catch {
      setErrorMsg(
        "Could not connect to the server. Make sure pizzahub-server is running."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handlePayNow(order) {
    const orderId = order._id || order.id;
    if (!orderId) return;

    const qty = Math.max(1, Number(order.quantity || 1));
    const total = Number(
      order.totalPrice ?? order.totalAmount ?? (order.price || 0) * qty
    );
    const unitPrice = Number(order.unitPrice ?? (qty > 0 ? total / qty : 0));
    const title =
      order.pizzaTitle ||
      order.menuItemTitle ||
      order.title ||
      "PizzaHub Order";

    setPayingOrderId(orderId);
    setErrorMsg("");

    try {
      const res = await fetch("/api/order_checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          pizzaTitle: title,
          quantity: qty,
          unitPrice,
          email: userInfo?.email || order.customerEmail || "",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.url) {
        setErrorMsg(data.error || "Failed to start Stripe checkout.");
        setPayingOrderId(null);
        return;
      }

      window.location.href = data.url;
    } catch {
      setErrorMsg("Network error while starting Stripe checkout.");
      setPayingOrderId(null);
    }
  }

  useEffect(() => {
    fetchMyOrders();
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Order History & Tracking
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-950">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {userInfo?.email
              ? `Signed in as ${userInfo.email}`
              : "View all pizzas you have ordered on PizzaHub."}
          </p>
        </div>

        {!unauthorized && (
          <button
            type="button"
            onClick={fetchMyOrders}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-800 hover:bg-stone-50 sm:text-sm"
          >
            <RefreshCw className="h-4 w-4 text-red-600" />
            <span>Refresh</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-amber-200 bg-white"
            />
          ))}
        </div>
      ) : unauthorized ? (
        <div className="mt-8 rounded-3xl border border-amber-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <LogIn className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-stone-900">
            Sign In Required
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            Please sign in with your account so we can load your orders securely
            using your session token.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </Link>
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-bold text-stone-800 hover:bg-amber-50"
            >
              <UtensilsCrossed className="h-4 w-4 text-red-600" />
              <span>Browse Menu</span>
            </Link>
          </div>
        </div>
      ) : errorMsg ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">
          {errorMsg}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-amber-200/80 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-stone-900">
            No Orders Yet
          </h2>
          <p className="mt-1.5 text-sm text-stone-600">
            Looks like you haven&apos;t ordered a pizza yet. Explore the menu to
            get started!
          </p>
          <Link
            href="/menu"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
          >
            <UtensilsCrossed className="h-4 w-4" />
            <span>Order Your First Pizza</span>
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const orderId = order._id || order.id;
            const title =
              order.pizzaTitle ||
              order.menuItemTitle ||
              order.title ||
              "PizzaHub Order";
            const qty = Number(order.quantity || 1);
            const total = Number(
              order.totalPrice ?? order.totalAmount ?? order.price * qty ?? 0
            );
            const status = order.status || "Pending";
            const paymentStatus = String(
              order.paymentStatus || "unpaid"
            ).toLowerCase();
            const isPaid = paymentStatus === "paid";
            const isCanceled =
              String(status).toLowerCase().includes("cancel") ||
              String(status).toLowerCase().includes("reject");

            return (
              <article
                key={orderId}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-extrabold text-stone-900">
                      {title}
                    </h2>
                    <span
                      className={`rounded-full border px-3 py-0.5 text-xs font-bold ${getStatusBadgeClass(
                        status
                      )}`}
                    >
                      {status}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-0.5 text-xs font-bold ${getPaymentBadgeClass(
                        paymentStatus
                      )}`}
                    >
                      {isPaid ? "Paid" : "Unpaid"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-stone-600 sm:text-sm">
                    <span>
                      Qty: <strong className="text-stone-900">{qty}</strong>
                    </span>
                    {order.deliveryAddress && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-amber-600" />
                        <span>{order.deliveryAddress}</span>
                      </span>
                    )}
                    {order.createdAt && (
                      <span className="inline-flex items-center gap-1 text-stone-500">
                        <Clock className="h-3.5 w-3.5" />
                        <span>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-stone-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0 sm:text-right">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 sm:block">
                      Total
                    </span>
                    <span className="text-xl font-extrabold text-red-600">
                      ${total.toFixed(2)}
                    </span>
                  </div>

                  {!isPaid && !isCanceled && (
                    <button
                      type="button"
                      disabled={payingOrderId === orderId}
                      onClick={() => handlePayNow(order)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      <span>
                        {payingOrderId === orderId ? "Redirecting..." : "Pay Now"}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}