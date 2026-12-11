import Link from "next/link";
import { MapPin, ArrowUpRight } from "lucide-react";

export default function MenuCard({ pizza }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative h-48 w-full overflow-hidden bg-amber-50">
        <img
          src={pizza.image}
          alt={pizza.title}
          className="h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-stone-800 shadow-sm">
          {pizza.category || "Specialty"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-bold text-stone-900">{pizza.title}</h2>
          <span className="shrink-0 text-base font-extrabold text-red-600">
            ${Number(pizza.price || 0).toFixed(2)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-sm text-stone-600">
          {pizza.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-amber-600" />
            <span>{pizza.location || "Local Kitchen"}</span>
          </span>

          <Link
            href={`/menu/${pizza._id}`}
            className="inline-flex items-center gap-1 font-bold text-red-600 hover:underline"
          >
            <span>Details & Order</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}