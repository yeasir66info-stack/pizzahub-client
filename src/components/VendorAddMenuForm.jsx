"use client";

import { useState } from "react";
import { PlusCircle, CheckCircle2, AlertCircle } from "lucide-react";
import AddMenuImageUploader from "@/components/AddMenuImageUploader";
import { authFetch } from "@/lib/pizzahub-api";

const CATEGORIES = ["Classic", "Meat Lovers", "Vegetarian", "Spicy"];

export default function VendorAddMenuForm({ onItemAdded }) {
  const [form, setForm] = useState({
    itemName: "",
    category: "Classic",
    price: "",
    location: "",
    description: "",
  });
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);

    const trimmedUrl = imageUrl.trim();
    if (!trimmedUrl) {
      setFeedback({
        type: "error",
        message: "Please upload an image to ImgBB before submitting.",
      });
      return;
    }

    const numericPrice = Number(form.price);
    if (!form.itemName.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      setFeedback({
        type: "error",
        message: "Please enter a valid pizza name and price.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch("/api/menu", {
        method: "POST",
        body: JSON.stringify({
          itemName: form.itemName.trim(),
          category: form.category,
          price: numericPrice,
          location: form.location.trim(),
          description: form.description.trim(),
          images: [trimmedUrl],
          image: trimmedUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: data.message || "Failed to add menu item.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: "Menu item added successfully!",
      });
      setForm({
        itemName: "",
        category: "Classic",
        price: "",
        location: "",
        description: "",
      });
      setImageUrl("");
      onItemAdded?.(data.item || data);
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while creating menu item.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-amber-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-xl font-extrabold text-stone-900">Add Menu Item</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold uppercase text-stone-600">
            Pizza Name *
          </label>
          <input
            type="text"
            required
            value={form.itemName}
            onChange={(e) => setForm({ ...form, itemName: e.target.value })}
            placeholder="e.g., Truffle Mushroom"
            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-stone-600">
            Category *
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-stone-600">
            Price (USD) *
          </label>
          <input
            type="number"
            step="0.01"
            min="0.5"
            required
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="14.99"
            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-stone-600">
            Kitchen Location *
          </label>
          <input
            type="text"
            required
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="Dhanmondi, Dhaka"
            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-stone-600">
          Description *
        </label>
        <textarea
          rows={3}
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Ingredients, crust style, toppings..."
          className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <AddMenuImageUploader
        imageUrl={imageUrl}
        onUploaded={(url) => setImageUrl(url)}
        required
      />

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl p-3 text-sm font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
      >
        <PlusCircle className="h-4 w-4" />
        <span>{submitting ? "Adding Item..." : "Add Menu Item"}</span>
      </button>
    </form>
  );
}