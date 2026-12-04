import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";
import { getCatalog, type Category } from "@/lib/catalog.functions";
import { categoryLabel, money } from "@/lib/money";

export const Route = createFileRoute("/shop")({
  loader: () => getCatalog(),
  component: Shop,
});

function Shop() {
  const { products, categories } = Route.useLoaderData();
  const [filter, setFilter] = useState<number | "all">("all");
  const roots = categories.filter((category) => category.parentId == null);
  const visible = useMemo(() => {
    if (filter === "all") return products;
    const childIds = new Set<number>();
    const walk = (parentId: number) => {
      for (const category of categories) {
        if (category.parentId === parentId) {
          childIds.add(category.id);
          walk(category.id);
        }
      }
    };
    walk(filter);
    const allowed = new Set([filter, ...childIds]);
    return products.filter((product) => allowed.has(product.categoryId));
  }, [filter, products, categories]);

  return (
    <Shell>
      <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <h1 className="font-display text-5xl tracking-tight md:text-6xl">Shop</h1>
        <p className="mt-3 max-w-md text-muted">Open a product to see the description and more pictures.</p>
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
          <FilterChip on={filter === "all"} onClick={() => setFilter("all")}>
            All
          </FilterChip>
          {roots.map((category) => (
            <FilterChip key={category.id} on={filter === category.id} onClick={() => setFilter(category.id)}>
              {category.name}
            </FilterChip>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="mt-10 text-muted">Nothing in this category yet.</p>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
            {visible.map((product) => (
              <Card key={product.id} product={product} categories={categories} />
            ))}
          </div>
        )}
      </section>
    </Shell>
  );
}

function FilterChip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-4 py-2 text-sm ${on ? "border-ink bg-ink text-paper" : "border-line"}`}
    >
      {children}
    </button>
  );
}

function Card({
  product,
  categories,
}: {
  product: { id: number; name: string; price: number; imageUrl: string; categoryId: number };
  categories: Category[];
}) {
  return (
    <Link to="/product/$id" params={{ id: String(product.id) }} className="block">
      <img src={product.imageUrl || ""} alt="" className="aspect-square w-full rounded-2xl bg-wash object-cover" />
      <p className="mt-3 text-xs tracking-wide text-muted uppercase">{categoryLabel(categories, product.categoryId)}</p>
      <h2 className="font-display text-xl leading-tight break-words sm:text-2xl">{product.name}</h2>
      <p className="text-sm">{money(product.price)}</p>
    </Link>
  );
}
