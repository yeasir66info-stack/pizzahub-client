"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Pizza,
  LogOut,
  LogIn,
  UserPlus,
  User,
  ShoppingBag,
  ChevronDown,
  Mail,
  ShieldCheck,
  LayoutDashboard,
  UserCog,
} from "lucide-react";

function readAuthFromStorage() {
  if (typeof window === "undefined") {
    return { token: null, user: null };
  }

  const token = localStorage.getItem("pizzahub_token");
  const rawUser = localStorage.getItem("pizzahub_user");

  if (!token) {
    return { token: null, user: null };
  }

  if (rawUser) {
    try {
      return { token, user: JSON.parse(rawUser) };
    } catch {
      return { token, user: { email: "Member", role: "customer" } };
    }
  }

  return { token, user: { email: "Member", role: "customer" } };
}

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const [auth, setAuth] = useState({ token: null, user: null });
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const syncAuth = () => {
      setAuth(readAuthFromStorage());
    };

    syncAuth();
    setUserMenuOpen(false);
    window.addEventListener("storage", syncAuth);
    window.addEventListener("pizzahub-auth-change", syncAuth);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("pizzahub-auth-change", syncAuth);
    };
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function handleSignOut() {
    localStorage.removeItem("pizzahub_token");
    localStorage.removeItem("pizzahub_user");
    window.dispatchEvent(new Event("pizzahub-auth-change"));
    setAuth({ token: null, user: null });
    setUserMenuOpen(false);
    router.push("/login");
  }

  const isSignedIn = Boolean(auth.token);
  const displayName =
    auth.user?.name ||
    (auth.user?.email ? auth.user.email.split("@")[0] : "Account");
  const roleLabel = auth.user?.role || "customer";

  const navLinkClass = (href) =>
    `text-sm font-semibold transition ${
      pathname === href || (href === "/dashboard" && pathname?.startsWith("/dashboard"))
        ? "text-red-600 underline underline-offset-4"
        : "text-stone-700 hover:text-red-600"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-amber-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-stone-950"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white">
            <Pizza className="h-5 w-5" />
          </span>
          <span>
            Pizza<span className="text-red-600">Hub</span>
          </span>
        </Link>

        <nav className="flex items-center gap-5 sm:gap-6">
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>
          <Link href="/menu" className={navLinkClass("/menu")}>
            Pizza Menu
          </Link>
          {isSignedIn && (
            <>
              <Link href="/orders" className={navLinkClass("/orders")}>
                My Orders
              </Link>
              <Link href="/dashboard" className={navLinkClass("/dashboard")}>
                Dashboard
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/menu"
            className="hidden items-center gap-1.5 rounded-xl bg-amber-100 px-3.5 py-2 text-xs font-bold text-amber-950 transition hover:bg-amber-200 sm:inline-flex"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-red-600" />
            <span>Order Now</span>
          </Link>

          {isSignedIn ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2 text-xs font-bold text-stone-900 shadow-sm transition hover:bg-amber-100"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white">
                  <User className="h-3.5 w-3.5" />
                </span>
                <span>{displayName}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-stone-600 transition-transform ${
                    userMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-amber-200/90 bg-white p-2 shadow-lg">
                  <div className="border-b border-stone-100 px-3 py-2.5">
                    <div className="text-sm font-extrabold text-stone-900">
                      {displayName}
                    </div>
                    {auth.user?.email && (
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-600">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                        <span className="truncate">{auth.user.email}</span>
                      </div>
                    )}
                    <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                      <span className="font-semibold uppercase tracking-wide text-amber-800">
                        {roleLabel}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 border-b border-stone-100 py-1.5">
                    <Link
                      href="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-stone-800 transition hover:bg-amber-50"
                    >
                      <LayoutDashboard className="h-4 w-4 text-red-600" />
                      <span>Dashboard</span>
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-stone-800 transition hover:bg-amber-50"
                    >
                      <UserCog className="h-4 w-4 text-red-600" />
                      <span>Profile Settings</span>
                    </Link>
                  </div>

                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-red-700 transition hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-stone-800 transition hover:bg-stone-50"
              >
                <LogIn className="h-3.5 w-3.5 text-red-600" />
                <span>Sign In</span>
              </Link>

              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-red-700"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Sign Up</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-30 h-16 border-b border-amber-200/80 bg-white/95" />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}