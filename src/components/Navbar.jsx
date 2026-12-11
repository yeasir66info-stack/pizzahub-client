"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pizza, ShoppingBag, UtensilsCrossed, UserPlus } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Pizza Menu" },
    { href: "/orders", label: "My Orders" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-amber-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-red-600"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
            <Pizza className="h-5 w-5" />
          </span>
          <span>
            Pizza<span className="text-amber-500">Hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold transition-colors ${
                  isActive
                    ? "text-red-600 underline decoration-2 underline-offset-8"
                    : "text-stone-700 hover:text-red-600"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/menu"
            className="hidden items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-amber-100 sm:inline-flex sm:text-sm"
          >
            <UtensilsCrossed className="h-4 w-4 text-red-600" />
            <span>Order Now</span>
          </Link>

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50 sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4 text-red-600" />
            <span>Sign In</span>
          </Link>

          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-red-700 sm:text-sm"
          >
            <UserPlus className="h-4 w-4" />
            <span>Sign Up</span>
          </Link>
        </div>
      </div>
    </header>
  );
}