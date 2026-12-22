"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import {
  authFetch,
  getStoredToken,
  saveAuthSession,
} from "@/lib/pizzahub-api";

export default function ProfileSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    image: "",
    businessName: "",
  });

  useEffect(() => {
    const stored = getStoredToken();
    if (!stored) {
      router.push("/login");
      return;
    }

    authFetch("/api/profile")
      .then((res) => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then((data) => {
        setForm({
          name: data.name || "",
          email: data.email || "",
          role: data.role || "customer",
          image: data.image || "",
          businessName: data.businessName || "",
        });
      })
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setIsError(false);

    try {
      const res = await authFetch("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name,
          image: form.image,
          businessName: form.businessName,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        saveAuthSession({
          user: {
            email: data.user?.email || form.email,
            name: data.user?.name || form.name,
            role: data.user?.role || form.role,
            image: data.user?.image || form.image,
            businessName: data.user?.businessName || form.businessName,
          },
        });
        setMessage("Profile updated successfully!");
      } else {
        setIsError(true);
        setMessage(data.message || "Update failed.");
      }
    } catch {
      setIsError(true);
      setMessage("Error updating profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-red-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Dashboard</span>
      </Link>

      <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold text-stone-900">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Role:{" "}
          <span className="font-bold capitalize text-amber-800">
            {form.role}
          </span>{" "}
          • {form.email}
        </p>

        {message && (
          <div
            className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${
              isError
                ? "bg-red-50 text-red-700"
                : "bg-emerald-50 text-emerald-800"
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-stone-600">
              Full Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-600">
              Profile Image URL
            </label>
            <input
              type="url"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          {form.role === "vendor" && (
            <div>
              <label className="block text-xs font-bold uppercase text-stone-600">
                Kitchen / Business Name
              </label>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) =>
                  setForm({ ...form, businessName: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}