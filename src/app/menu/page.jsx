"use client";

import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import MenuCard from "@/components/MenuCard";

const CATEGORIES = ["All", "Classic", "Meat Lovers", "Vegetarian", "Spicy"];

const SAMPLE_MENU = [
  {
    _id: "sample-1",
    title: "Classic Margherita",
    category: "Classic",
    price: 12.99,
    location: "Downtown Kitchen",
    description:
      "San Marzano tomato sauce, fresh buffalo mozzarella, sweet basil, and olive oil.",
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80",
  },
  {
    _id: "sample-2",
    title: "Spicy Pepperoni Feast",
    category: "Meat Lovers",
    price: 15.49,
    location: "Westside Oven",
    description:
      "Crispy cupped pepperoni, aged provolone, chili flakes, and signature herb crust.",
    image:
      "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80",
  },
  {
    _id: "sample-3",
    title: "Garden Truffle Veggie",
    category: "Vegetarian",
    price: 14.29,
    location: "Greenwood Hub",
    description:
      "Charred bell peppers, wild cremini mushrooms, red onions, black olives, and mozzarella.",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
  },
  {
    _id: "sample-4",
    title: "Fiery Jalapeno Inferno",
    category: "Spicy",
    price: 13.79,
    location: "Downtown Kitchen",
    description:
      "Spicy habanero oil, fresh jalapenos, red chili sauce, roasted corn, and cheddar blend.",
    image:
      "https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=800&q=80",
  },
];

export default function MenuPage() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    let ignore = false;

    async function loadMenu() {
      setLoading(true);
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

      const params = new URLSearchParams();
      if (category && category !== "All") params.set("category", category);
      if (search.trim()) params.set("search", search.trim());
      if (sort) params.set("sort", sort);

      try {
        const res = await fetch(`${apiUrl}/api/menu?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load menu");
        const data = await res.json();

        if (!ignore) {
          if (Array.isArray(data) && data.length > 0) {
            setPizzas(data);
          } else {
            // ডাটাবেসে এখনো আইটেম না থাকলে ইউজার যাতে ফিল্টার/সার্চ টেস্ট করতে পারে
            const filteredSample = SAMPLE_MENU.filter((item) => {
              const matchCat =
                category === "All" || item.category === category;
              const matchSearch =
                !search.trim() ||
                item.title.toLowerCase().includes(search.trim().toLowerCase());
              return matchCat && matchSearch;
            }).sort((a, b) => {
              if (sort === "price-asc") return a.price - b.price;
              if (sort === "price-desc") return b.price - a.price;
              return 0;
            });
            setPizzas(filteredSample);
          }
        }
      } catch {
        if (!ignore) {
          setPizzas(SAMPLE_MENU);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    const timer = setTimeout(loadMenu, 200);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [category, search, sort]);

  function handleReset() {
    setCategory("All");
    setSearch("");
    setSort("newest");
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Fresh From The Oven
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-950">
            Pizza Menu
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Search by pizza name, filter by category, or sort by price.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Filters</span>
        </button>
      </div>

      {/* Search & Sort Bar */}
      <div className="mt-6 grid gap-4 rounded-2xl border border-amber-200/80 bg-white p-4 shadow-sm sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pizza by name (e.g., Margherita, Pepperoni)..."
            className="w-full rounded-xl border border-stone-300 py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-red-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-stone-500" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm font-medium text-stone-800 focus:border-red-500 focus:outline-none"
          >
            <option value="newest">Sort: Featured / Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-red-600 text-white shadow-sm"
                  : "border border-amber-200 bg-white text-stone-700 hover:bg-amber-50"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Menu Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-amber-100 bg-white"
            />
          ))}
        </div>
      ) : pizzas.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-white p-10 text-center">
          <p className="text-base font-bold text-stone-800">
            No pizzas match your filter.
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Try clearing your search keyword or switching categories.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pizzas.map((pizza) => (
            <MenuCard key={pizza._id} pizza={pizza} />
          ))}
        </div>
      )}
    </section>
  );
}