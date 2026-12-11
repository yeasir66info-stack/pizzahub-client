import Link from "next/link";
import { Flame, Clock, ShieldCheck, ArrowRight, Pizza } from "lucide-react";

const FALLBACK_PIZZAS = [
  {
    _id: "sample-1",
    title: "Classic Margherita",
    category: "Classic",
    price: 12.99,
    location: "Downtown Kitchen",
    description:
      "San Marzano tomato sauce, fresh buffalo mozzarella, sweet basil, and extra-virgin olive oil.",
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
      "Crispy cupped pepperoni, aged provolone, roasted chili flakes, and signature herb crust.",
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
      "Charred bell peppers, wild cremini mushrooms, red onions, black olives, and melted mozzarella.",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
  },
];

async function getFeaturedPizzas() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  try {
    const res = await fetch(`${apiUrl}/api/menu/featured`, {
      cache: "no-store",
    });
    if (!res.ok) return FALLBACK_PIZZAS;
    const data = await res.json();
    return Array.isArray(data) && data.length > 0 ? data : FALLBACK_PIZZAS;
  } catch {
    return FALLBACK_PIZZAS;
  }
}

export default async function HomePage() {
  const featuredPizzas = await getFeaturedPizzas();

  return (
    <div className="bg-amber-50/40 text-stone-900">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid items-center gap-10 rounded-3xl border border-amber-200/80 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-red-600">
              <Flame className="h-3.5 w-3.5" />
              Hot Stone-Baked Daily
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-stone-950 sm:text-5xl">
              Freshly Baked Pizza,{" "}
              <span className="text-red-600">Delivered Piping Hot.</span>
            </h1>

            <p className="mt-4 text-base leading-relaxed text-stone-600 sm:text-lg">
              Crafted with 48-hour fermented dough, vine-ripened sauces, and
              premium toppings from trusted neighborhood kitchens.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
              >
                <span>Explore Full Menu</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/orders"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-800 transition hover:bg-amber-50"
              >
                <Pizza className="h-4 w-4 text-amber-600" />
                <span>My Orders</span>
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-amber-100 bg-amber-50">
            <img
              src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=80"
              alt="Fresh wood-fired pizza on PizzaHub"
              className="h-72 w-full object-cover sm:h-96"
            />
          </div>
        </div>
      </section>

      {/* Featured Pizzas Section */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Crowd Favorites
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-950 sm:text-3xl">
              Featured Pizzas
            </h2>
          </div>

          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-red-600 hover:text-red-700"
          >
            <span>View all items</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredPizzas.map((pizza) => (
            <article
              key={pizza._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-amber-200/70 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <img
                src={pizza.image}
                alt={pizza.title}
                className="h-48 w-full object-cover"
              />

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                    {pizza.category || "Specialty"}
                  </span>
                  <span className="text-base font-extrabold text-red-600">
                    ${Number(pizza.price || 0).toFixed(2)}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold text-stone-900">
                  {pizza.title}
                </h3>

                <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-stone-600">
                  {pizza.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
                  <span>{pizza.location || "Local Kitchen"}</span>
                  <Link
                    href={`/menu/${pizza._id}`}
                    className="font-bold text-red-600 hover:underline"
                  >
                    Order Details →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Why PizzaHub Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-3xl border border-amber-200/80 bg-white p-6 sm:grid-cols-3 sm:p-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900">Fast 30-Min Delivery</h3>
              <p className="mt-1 text-sm text-stone-600">
                Baked to order and dispatched promptly from nearby ovens.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900">Fresh Daily Dough</h3>
              <p className="mt-1 text-sm text-stone-600">
                Hand-stretched crust made fresh every morning with zero shortcuts.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900">Quality & Hygiene</h3>
              <p className="mt-1 text-sm text-stone-600">
                Verified kitchens and safe packaging from oven to doorstep.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}