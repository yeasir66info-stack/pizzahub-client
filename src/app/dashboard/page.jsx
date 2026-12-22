"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Pizza,
  ShoppingBag,
  Users,
  PlusCircle,
  CheckCircle2,
  XCircle,
  Trash2,
  UserCog,
  ShieldAlert,
  Loader2,
} from "lucide-react";
import AddMenuImageUploader from "@/components/AddMenuImageUploader";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getStoredToken() {
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("pizzahub_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    ""
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Customer state
  const [myOrders, setMyOrders] = useState([]);

  // Vendor state
  const [vendorMenu, setVendorMenu] = useState([]);
  const [vendorOrders, setVendorOrders] = useState([]);
  const [newPizza, setNewPizza] = useState({
    itemName: "",
    category: "Classic",
    price: "",
    location: "",
    image: "",
    description: "",
  });
  const [uploaderKey, setUploaderKey] = useState(0);
  const [submittingPizza, setSubmittingPizza] = useState(false);

  // Admin state
  const [allUsers, setAllUsers] = useState([]);
  const [allMenu, setAllMenu] = useState([]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadDashboardData = useCallback(async (authToken) => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${authToken}` };

      const profileRes = await fetch(`${API_URL}/api/profile`, { headers });
      if (!profileRes.ok) {
        router.push("/login");
        return;
      }

      const userData = await profileRes.json();
      setProfile(userData);

      if (userData.role === "customer") {
        const ordersRes = await fetch(`${API_URL}/api/my-orders`, { headers });
        if (ordersRes.ok) setMyOrders(await ordersRes.json());
      } else if (userData.role === "vendor") {
        const [menuRes, ordersRes] = await Promise.all([
          fetch(`${API_URL}/api/vendor/menu`, { headers }),
          fetch(`${API_URL}/api/vendor/orders`, { headers }),
        ]);
        if (menuRes.ok) setVendorMenu(await menuRes.json());
        if (ordersRes.ok) setVendorOrders(await ordersRes.json());
      } else if (userData.role === "admin") {
        const [usersRes, menuRes] = await Promise.all([
          fetch(`${API_URL}/api/admin/users`, { headers }),
          fetch(`${API_URL}/api/admin/menu`, { headers }),
        ]);
        if (usersRes.ok) setAllUsers(await usersRes.json());
        if (menuRes.ok) setAllMenu(await menuRes.json());
      }
    } catch {
      showToast("Failed to load dashboard data.", "error");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const stored = getStoredToken();
    if (!stored) {
      router.push("/login");
      return;
    }
    setToken(stored);
    loadDashboardData(stored);
  }, [loadDashboardData, router]);

  // Customer: cancel pending order
  const handleCancelOrder = async (orderId) => {
    try {
      const res = await fetch(`${API_URL}/api/orders/${orderId}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.message || "Cancel failed", "error");
      showToast("Order cancelled successfully.");
      loadDashboardData(token);
    } catch {
      showToast("Error cancelling order.", "error");
    }
  };

  // Vendor: add new pizza
  const handleCreatePizza = async (e) => {
    e.preventDefault();

    const uploadedImageUrl = newPizza.image.trim();
    if (!uploadedImageUrl) {
      showToast("Please upload a pizza image to ImgBB first.", "error");
      return;
    }

    setSubmittingPizza(true);
    try {
      const res = await fetch(`${API_URL}/api/menu`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...newPizza,
          price: Number(newPizza.price),
          image: uploadedImageUrl,
          images: [uploadedImageUrl],
        }),
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.message || "Failed to add item", "error");

      showToast("Pizza submitted for admin approval!");
      setNewPizza({
        itemName: "",
        category: "Classic",
        price: "",
        location: "",
        image: "",
        description: "",
      });
      setUploaderKey((prev) => prev + 1);
      loadDashboardData(token);
    } catch {
      showToast("Failed to submit pizza.", "error");
    } finally {
      setSubmittingPizza(false);
    }
  };

  // Vendor: delete pizza
  const handleDeletePizza = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/menu/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.message || "Delete failed", "error");
      showToast("Menu item deleted.");
      loadDashboardData(token);
    } catch {
      showToast("Error deleting menu item.", "error");
    }
  };

  // Vendor: accept/reject/deliver order
  const handleOrderStatus = async (orderId, status) => {
    try {
      const res = await fetch(`${API_URL}/api/vendor/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.message || "Update failed", "error");
      showToast(`Order marked as ${status}.`);
      loadDashboardData(token);
    } catch {
      showToast("Failed to update order.", "error");
    }
  };

  // Admin: update user role or block status
  const handleUserUpdate = async (userId, payload) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.message || "Update failed", "error");
      showToast("User updated.");
      loadDashboardData(token);
    } catch {
      showToast("Failed to update user.", "error");
    }
  };

  // Admin: approve/reject menu item
  const handleMenuModeration = async (itemId, status) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/menu/${itemId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) return showToast(data.message || "Status update failed", "error");
      showToast(`Menu item ${status}.`);
      loadDashboardData(token);
    } catch {
      showToast("Failed to moderate item.", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
            toast.type === "error" ? "bg-red-600" : "bg-emerald-600"
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Dashboard Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
            {profile.role} Dashboard
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-stone-900">
            Welcome back, {profile.name}
          </h1>
          <p className="text-sm text-stone-500">{profile.email}</p>
        </div>

        <Link
          href="/dashboard/profile"
          className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-amber-50/60 px-4 py-2.5 text-sm font-bold text-stone-800 transition hover:bg-amber-100"
        >
          <UserCog className="h-4 w-4 text-red-600" />
          <span>Profile Settings</span>
        </Link>
      </div>

      {/* ==================== CUSTOMER VIEW ==================== */}
      {profile.role === "customer" && (
        <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
              <ShoppingBag className="h-5 w-5 text-red-600" />
              <span>My Orders ({myOrders.length})</span>
            </h2>
            <Link
              href="/menu"
              className="text-sm font-bold text-red-600 hover:underline"
            >
              + Order More Pizza
            </Link>
          </div>

          {myOrders.length === 0 ? (
            <p className="text-sm text-stone-500">You have not placed any orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="py-3 pr-4">Pizza</th>
                    <th className="py-3 pr-4">Qty</th>
                    <th className="py-3 pr-4">Total</th>
                    <th className="py-3 pr-4">Delivery</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {myOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="py-3 pr-4 font-semibold text-stone-900">
                        {order.pizzaTitle}
                      </td>
                      <td className="py-3 pr-4">{order.quantity}</td>
                      <td className="py-3 pr-4 font-bold text-red-600">
                        ${Number(order.totalAmount || 0).toFixed(2)}
                      </td>
                      <td className="py-3 pr-4 text-xs text-stone-600">
                        {order.deliveryAddress}
                        {order.deliveryDate ? ` (${order.deliveryDate})` : ""}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold capitalize text-amber-900">
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3">
                        {order.status === "pending" && (
                          <button
                            onClick={() => handleCancelOrder(order._id)}
                            className="rounded-lg bg-red-50 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-100"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ==================== VENDOR VIEW ==================== */}
      {profile.role === "vendor" && (
        <div className="space-y-8">
          {/* Add New Pizza Form */}
          <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-stone-900">
              <PlusCircle className="h-5 w-5 text-red-600" />
              <span>Add New Pizza Item</span>
            </h2>

            <form onSubmit={handleCreatePizza} className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Pizza Name (e.g., Smoked BBQ Chicken)"
                value={newPizza.itemName}
                onChange={(e) => setNewPizza({ ...newPizza, itemName: e.target.value })}
                className="rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
              />
              <select
                value={newPizza.category}
                onChange={(e) => setNewPizza({ ...newPizza, category: e.target.value })}
                className="rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm"
              >
                <option value="Classic">Classic</option>
                <option value="Meat Lovers">Meat Lovers</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Spicy">Spicy</option>
                <option value="Specialty">Specialty</option>
              </select>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                placeholder="Price ($)"
                value={newPizza.price}
                onChange={(e) => setNewPizza({ ...newPizza, price: e.target.value })}
                className="rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Kitchen Location (e.g., Dhaka)"
                value={newPizza.location}
                onChange={(e) => setNewPizza({ ...newPizza, location: e.target.value })}
                className="rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
              />
              <div className="sm:col-span-2">
                <AddMenuImageUploader
                  key={uploaderKey}
                  imageUrl={newPizza.image}
                  onUploaded={(url) =>
                    setNewPizza((prev) => ({ ...prev, image: url }))
                  }
                  required
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Short description & toppings"
                value={newPizza.description}
                onChange={(e) => setNewPizza({ ...newPizza, description: e.target.value })}
                className="rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm sm:col-span-2"
              />
              <button
                type="submit"
                disabled={submittingPizza}
                className="w-fit rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {submittingPizza ? "Submitting..." : "Submit Menu Item"}
              </button>
            </form>
          </section>

          {/* Vendor Incoming Orders */}
          <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-stone-900">
              <ShoppingBag className="h-5 w-5 text-red-600" />
              <span>Incoming Customer Orders ({vendorOrders.length})</span>
            </h2>

            {vendorOrders.length === 0 ? (
              <p className="text-sm text-stone-500">No incoming orders yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                    <tr>
                      <th className="py-3 pr-4">Item</th>
                      <th className="py-3 pr-4">Customer</th>
                      <th className="py-3 pr-4">Qty / Total</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {vendorOrders.map((order) => (
                      <tr key={order._id}>
                        <td className="py-3 pr-4 font-semibold">{order.pizzaTitle}</td>
                        <td className="py-3 pr-4 text-xs">
                          <div>{order.customerName}</div>
                          <div className="text-stone-500">{order.deliveryAddress}</div>
                        </td>
                        <td className="py-3 pr-4 font-bold">
                          {order.quantity}x — ${Number(order.totalAmount || 0).toFixed(2)}
                        </td>
                        <td className="py-3 pr-4 capitalize">{order.status}</td>
                        <td className="flex flex-wrap gap-2 py-3">
                          {order.status === "pending" && (
                            <>
                              <button
                                onClick={() => handleOrderStatus(order._id, "accepted")}
                                className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleOrderStatus(order._id, "rejected")}
                                className="rounded-lg bg-red-600 px-3 py-1 text-xs font-bold text-white"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {order.status === "accepted" && (
                            <button
                              onClick={() => handleOrderStatus(order._id, "delivered")}
                              className="rounded-lg bg-amber-600 px-3 py-1 text-xs font-bold text-white"
                            >
                              Mark Delivered
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Vendor Own Menu Items */}
          <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-stone-900">
              <Pizza className="h-5 w-5 text-red-600" />
              <span>My Menu Items ({vendorMenu.length})</span>
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {vendorMenu.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col justify-between rounded-xl border border-stone-200 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold capitalize text-amber-900">
                        {item.status}
                      </span>
                      <span className="font-bold text-red-600">
                        ${Number(item.price || 0).toFixed(2)}
                      </span>
                    </div>
                    <h3 className="mt-2 font-bold text-stone-900">{item.itemName}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                      {item.description}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeletePizza(item._id)}
                    className="mt-4 inline-flex w-fit items-center gap-1 text-xs font-bold text-red-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Item</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================== ADMIN VIEW ==================== */}
      {profile.role === "admin" && (
        <div className="space-y-8">
          {/* Menu Moderation */}
          <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-stone-900">
              <ShieldAlert className="h-5 w-5 text-red-600" />
              <span>Menu Moderation ({allMenu.length})</span>
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="py-3 pr-4">Pizza</th>
                    <th className="py-3 pr-4">Vendor</th>
                    <th className="py-3 pr-4">Price</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {allMenu.map((item) => (
                    <tr key={item._id}>
                      <td className="py-3 pr-4 font-semibold">{item.itemName}</td>
                      <td className="py-3 pr-4 text-xs text-stone-500">
                        {item.vendorEmail || "N/A"}
                      </td>
                      <td className="py-3 pr-4 font-bold">
                        ${Number(item.price || 0).toFixed(2)}
                      </td>
                      <td className="py-3 pr-4 capitalize">{item.status}</td>
                      <td className="flex gap-2 py-3">
                        <button
                          onClick={() => handleMenuModeration(item._id, "approved")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleMenuModeration(item._id, "rejected")}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-xs font-bold text-white"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* User Management */}
          <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-stone-900">
              <Users className="h-5 w-5 text-red-600" />
              <span>Manage Users ({allUsers.length})</span>
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {allUsers.map((u) => (
                    <tr key={u._id}>
                      <td className="py-3 pr-4 font-semibold">{u.name}</td>
                      <td className="py-3 pr-4 text-xs text-stone-600">{u.email}</td>
                      <td className="py-3 pr-4">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            handleUserUpdate(u._id, { role: e.target.value })
                          }
                          className="rounded-lg border border-stone-300 px-2 py-1 text-xs font-semibold"
                        >
                          <option value="customer">customer</option>
                          <option value="vendor">vendor</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() =>
                            handleUserUpdate(u._id, { isBlocked: !u.isBlocked })
                          }
                          className={`rounded-lg px-3 py-1 text-xs font-bold text-white ${
                            u.isBlocked ? "bg-emerald-600" : "bg-red-600"
                          }`}
                        >
                          {u.isBlocked ? "Unblock" : "Block"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}