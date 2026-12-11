import Link from "next/link";
import { Pizza } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-amber-200/80 bg-stone-950 text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xl font-extrabold text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white">
              <Pizza className="h-4 w-4" />
            </span>
            <span>
              Pizza<span className="text-amber-400">Hub</span>
            </span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-stone-400">
            Handcrafted pizzas, fresh dough, and hot doorstep delivery across
            your neighborhood kitchens.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Quick Links
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-amber-400">
                Home
              </Link>
            </li>
            <li>
              <Link href="/menu" className="hover:text-amber-400">
                Explore Pizza Menu
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-amber-400">
                Track My Orders
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Kitchen Hours & Support
          </h3>
          <p className="mt-3 text-sm text-stone-400">
            Open Daily: 10:00 AM – 11:30 PM
          </p>
          <p className="mt-1 text-sm text-stone-400">
            Support: support@pizzahub.local
          </p>
        </div>
      </div>

      <div className="border-t border-stone-800 py-4 text-center text-xs text-stone-500">
        © 2026 PizzaHub. All rights reserved.
      </div>
    </footer>
  );
}