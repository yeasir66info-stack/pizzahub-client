"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Store,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  authFetch,
  getStoredToken,
  getStoredUser,
} from "@/lib/pizzahub-api";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80";

const SAMPLE_ITEMS = {
  "sample-1": {
    _id: "sample-1",
    isSample: true,
    itemName: "Classic Margherita",
    category: "Classic",
    price: 12.99,
    location: "Downtown Kitchen",
    vendorEmail: "kitchen@pizzahub.local",
    description:
      "San Marzano tomato sauce, fresh buffalo mozzarella, sweet basil, and extra-virgin olive oil baked on stone hearth.",
    images: [
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80",
    ],
  },
  "sample-2": {
    _id: "sample-2",
    isSample: true,
    itemName: "Spicy Pepperoni Feast",
    category: "Meat Lovers",
    price: 15.49,
    location: "Westside Oven",
    vendorEmail: "westside@pizzahub.local",
    description:
      "Crispy cupped pepperoni, aged provolone, roasted chili flakes, and signature herb crust.",
    images: [
      "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80",
    ],
  },
  "sample-3": {
    _id: "sample-3",
    isSample: true,
    itemName: "Garden Truffle Veggie",
    category: "Vegetarian",
    price: 14.29,
    location: "Greenwood Hub",
    vendorEmail: "greenwood@pizzahub.local",
    description:
      "Charred bell peppers, wild cremini mushrooms, red onions, black olives, and melted mozzarella.",
    images: [
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    ],
  },
  "sample-4": {
    _id: "sample-4",
    isSample: true,
    itemName: "Fiery Jalapeno Inferno",
    category: "Spicy",
    price: 13.79,
    location: "Downtown Kitchen",
    vendorEmail: "kitchen@pizzahub.local",
    description:
      "Spicy habanero oil, fresh jalapenos, red chili sauce, roasted corn, and cheddar blend.",
    images: [
      "https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=800&q=80",
    ],
  },
};

function isValidObjectId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
}

function getTodayDateString() {
  return new Date().toISOString().split("T")[0];
}

function PizzaDetailsContent() {
  const { id } = useParams();
  const router = useRouter();

  const [pizza, setPizza] = useState(null);
  const [selectedImage, setSelectedImage] = useState(FALLBACK_IMAGE);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [deliveryDate, setDeliveryDate] = useState(getTodayDateString());
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setCurrentUser(getStoredUser());
  }, []);

  useEffect(() => {
    let ignore = false;

    async function fetchPizza() {
      if (!id) return;
      setLoading(true);
      setFeedback(null);
      setPizza(null);

      const rawId = Array.isArray(id) ? id[0] : id;
      const token = getStoredToken();

      if (!token) {
        router.replace("/login");
        return;
      }

      if (!isValidObjectId(rawId)) {
        if (!ignore) {
          if (SAMPLE_ITEMS[rawId]) {
            const sample = { ...SAMPLE_ITEMS[rawId], isSample: true };
            setPizza(sample);
            setSelectedImage(sample.images[0] || FALLBACK_IMAGE);
          } else {
            setFeedback({
              type: "error",
              message: "Invalid pizza ID.",
            });
          }
          setLoading(false);
        }
        return;
      }

      try {
        const res = await authFetch(`/api/menu/${rawId}`);

        if (res.status === 401 || res.status === 403) {
          router.replace("/login");
          return;
        }

        if (!res.ok) {
          let errMsg = "Pizza not found or unavailable.";
          try {
            const errData = await res.json();
            if (errData?.message) errMsg = errData.message;
          } catch {
            // ignore non-json error response
          }
          if (!ignore) {
            setFeedback({ type: "error", message: errMsg });
            setLoading(false);
          }
          return;
        }

        const data = await res.json();
        const item = data.item || data.menuItem || data;
        if (!ignore && item?._id) {
          const imgs =
            Array.isArray(item.images) && item.images.length > 0
              ? item.images
              : item.image
                ? [item.image]
                : [FALLBACK_IMAGE];
          setPizza({
            ...item,
            itemName: item.itemName || item.title || "Pizza",
            images: imgs,
            isSample: false,
          });
          setSelectedImage(imgs[0]);
        } else if (!ignore) {
          setFeedback({
            type: "error",
            message: "Pizza not found.",
          });
        }
      } catch {
        if (!ignore) {
          setFeedback({
            type: "error",
            message:
              "Could not load pizza details. Make sure pizzahub-server is running.",
          });
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchPizza();
    return () => {
      ignore = true;
    };
  }, [id, router]);

  async function handleOrderSubmit(e) {
    e.preventDefault();
    if (!pizza) return;

    setFeedback(null);

    if (pizza.isSample || !isValidObjectId(pizza._id)) {
      setFeedback({
        type: "error",
        message:
          "This is a sample preview item. Please select an approved pizza from the database menu to place an order.",
      });
      return;
    }

    const numericQty = Math.max(1, Math.floor(Number(quantity) || 1));
    const trimmedAddress = deliveryAddress.trim();
    const trimmedDate = deliveryDate.trim();

    if (!trimmedDate || !trimmedAddress) {
      setFeedback({
        type: "error",
        message: "Please provide both delivery date and delivery address.",
      });
      return;
    }

    const token = getStoredToken();
    if (!token) {
      router.push("/login");
      return;
    }

    const savedUser = getStoredUser() || currentUser || {};
    setSubmitting(true);

    try {
      const res = await authFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          itemId: pizza._id,
          quantity: numericQty,
          deliveryDate: trimmedDate,
          deliveryAddress: trimmedAddress,
          message: message.trim(),
        }),
      });

      if (res.status === 401 || res.status === 403) {
        router.push("/login");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.message || "Could not place order.",
        });
        setSubmitting(false);
        return;
      }

      const createdOrder = data.order || {};
      const orderId = data.insertedId || createdOrder._id;

      if (data.checkoutUrl) {
        setFeedback({
          type: "success",
          message: "Order created! Redirecting to Stripe payment...",
        });
        window.location.href = data.checkoutUrl;
        return;
      }

      const checkoutRes = await fetch("/api/order_checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          pizzaTitle:
            createdOrder.pizzaTitle || pizza.itemName || pizza.title || "Pizza",
          quantity: createdOrder.quantity || numericQty,
          unitPrice: createdOrder.unitPrice || pizza.price,
          email: savedUser?.email || "",
        }),
      });

      const checkoutData = await checkoutRes.json();
      if (!checkoutRes.ok || !checkoutData.url) {
        setFeedback({
          type: "error",
          message:
            checkoutData.error ||
            "Order saved, but could not start Stripe checkout.",
        });
        setSubmitting(false);
        return;
      }

      setFeedback({
        type: "success",
        message: "Order created! Redirecting to Stripe payment...",
      });
      window.location.href = checkoutData.url;
    } catch {
      setFeedback({
        type: "error",
        message:
          "Network error while placing order. Make sure server is running.",
      });
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl border border-amber-200 bg-white" />
      </div>
    );
  }

  if (!pizza) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-lg font-bold text-stone-800">
          {feedback?.message || "Pizza not found."}
        </p>
        <Link
          href="/menu"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Menu</span>
        </Link>
      </div>
    );
  }

  const unitPrice = Number(pizza.price || 0);
  const totalPrice = (unitPrice * quantity).toFixed(2);
  const displayTitle = pizza.itemName || pizza.title || "Pizza";
  const gallery =
    Array.isArray(pizza.images) && pizza.images.length > 0
      ? pizza.images
      : [FALLBACK_IMAGE];

  const isOwnVendorItem =
    currentUser?.role === "vendor" &&
    pizza.vendorEmail &&
    currentUser?.email &&
    pizza.vendorEmail.toLowerCase() === currentUser.email.toLowerCase();
  const isAdminUser = currentUser?.role === "admin";
  const isUnavailableItem =
    !pizza.isSample && pizza.status && pizza.status !== "approved";

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/menu"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-red-600"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Pizza Menu</span>
      </Link>

      <div className="mt-6 grid gap-8 rounded-3xl border border-amber-200/80 bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-8">
        <div>
          <div className="overflow-hidden rounded-2xl border border-amber-100 bg-amber-50">
            <img
              src={selectedImage || FALLBACK_IMAGE}
              alt={displayTitle}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="h-72 w-full object-cover sm:h-96"
            />
          </div>

          {gallery.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === imgUrl
                      ? "border-red-600"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${displayTitle} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                  {pizza.category || "Specialty"}
                </span>
                {pizza.isSample && (
                  <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
                    Sample Preview
                  </span>
                )}
              </div>
              <span className="text-2xl font-extrabold text-red-600">
                ${unitPrice.toFixed(2)}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-stone-950 sm:text-3xl">
              {displayTitle}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
              {pizza.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-4 border-y border-stone-100 py-3 text-xs text-stone-600 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-amber-600" />
                <span>{pizza.location || "Local Kitchen"}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Store className="h-4 w-4 text-red-600" />
                <span>{pizza.vendorEmail || "Verified Partner"}</span>
              </span>
            </div>

            {isAdminUser || isOwnVendorItem || isUnavailableItem ? (
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm font-semibold text-stone-700">
                {isAdminUser
                  ? "Admin accounts cannot place customer orders."
                  : isOwnVendorItem
                    ? "You cannot order your own menu item."
                    : "This menu item is currently not available for ordering."}
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:border-red-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                      Delivery Date
                    </label>
                    <input
                      type="date"
                      required
                      min={getTodayDateString()}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:border-red-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                      Total Amount
                    </label>
                    <div className="mt-1.5 flex h-[42px] items-center rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 text-base font-extrabold text-stone-950">
                      ${totalPrice}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Delivery Address
                  </label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House, Road, Area / Landmark..."
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-red-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                    Special Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Extra chili flakes, call on arrival, etc."
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-red-500 focus:outline-none"
                  />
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
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-60"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "Redirecting to Checkout..."
                      : `Place Order ($${totalPrice})`}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function PizzaDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-3xl border border-amber-200 bg-white" />
        </div>
      }
    >
      <PizzaDetailsContent />
    </Suspense>
  );
}