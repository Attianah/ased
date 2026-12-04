import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { getProduct } from "@/lib/catalog.functions";
import { useCart } from "@/lib/cart";
import { ASED_PHONE_LABEL, callHref, categoryLabel, categoryPath, money, qualifiesForFreeAccraDelivery, whatsappHref, youtubeId } from "@/lib/money";

export const Route = createFileRoute("/product/$id")({
  loader: async ({ params }) => {
    const id = Number(params.id);
    if (!Number.isInteger(id)) throw notFound();
    const result = await getProduct({ data: { id } });
    if (!result) throw notFound();
    return result;
  },
  component: ProductPage,
});

function ProductPage() {
  const { product, categories, pay } = Route.useLoaderData();
  const add = useCart((state) => state.add);
  const shots = [product.imageUrl, ...product.gallery].filter(Boolean);
  const [active, setActive] = useState(shots[0] ?? "");
  const [qty, setQty] = useState(1);
  const path = categoryPath(categories, product.categoryId);
  const freeDelivery = qualifiesForFreeAccraDelivery(path);
  const total = product.price * qty;

  return (
    <Shell>
      <article className="mx-auto grid max-w-6xl gap-8 px-5 py-10 md:grid-cols-2 md:px-8">
        <div>
          {active && <img src={active} alt="" className="aspect-square w-full rounded-2xl object-cover" />}
          {shots.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {shots.map((shot) => (
                <button key={shot} type="button" onClick={() => setActive(shot)} className="shrink-0">
                  <img src={shot} alt="" className="size-20 rounded-xl object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="text-xs tracking-wide text-muted uppercase">{categoryLabel(categories, product.categoryId)}</p>
          <h1 className="mt-2 font-display text-4xl tracking-tight break-words sm:text-5xl">{product.name}</h1>
          <p className="mt-3 text-xl">{money(product.price)} each</p>
          <p className="mt-4 whitespace-pre-wrap text-muted">{product.description || "No extra description yet."}</p>
          <div className="mt-6 flex items-center gap-3">
            <div className="inline-flex h-11 items-center rounded-full border border-ink">
              <button type="button" className="size-10" aria-label="Decrease" onClick={() => setQty((value) => Math.max(1, value - 1))}>
                \u2212
              </button>
              <span className="w-6 text-center text-sm">{qty}</span>
              <button type="button" className="size-10" aria-label="Increase" onClick={() => setQty((value) => Math.min(20, value + 1))}>
                +
              </button>
            </div>
            <p className="text-lg">Total {money(total)}</p>
          </div>
          <button
            type="button"
            className="mt-4 h-12 rounded-full bg-ink px-6 text-sm text-paper"
            onClick={() => add(product.id, qty, product.name)}
          >
            Add to cart
          </button>
          <Link to="/checkout" className="mt-3 inline-block text-sm underline">
            Go to cart
          </Link>
          <p className="mt-4 flex gap-4 text-sm">
            <a href={callHref(pay.whatsappNumber)} className="underline">
              Call {ASED_PHONE_LABEL}
            </a>
            <a href={whatsappHref(pay.whatsappNumber, `Hello Ased, I am asking about ${product.name}`)} target="_blank" rel="noreferrer" className="underline">
              WhatsApp
            </a>
          </p>
          <p className="mt-4 text-sm text-muted">
            {freeDelivery
              ? "Free delivery inside Accra for phones and laptops. Outside Accra, delivery is paid separately, or collect the item on GCTU campus."
              : "Delivery for this item is paid separately, or you can meet on the GCTU (Ghana Communication Technology University) campus to collect it. Free Accra delivery is only for phones and laptops."}
          </p>
          {product.videos.length > 0 && (
            <div className="mt-8 space-y-4">
              <h2 className="font-display text-3xl">Video</h2>
              {product.videos.map((video) => {
                const id = youtubeId(video);
                return id ? (
                  <iframe
                    key={video}
                    title={product.name}
                    src={`https://www.youtube.com/embed/${id}`}
                    className="aspect-video w-full rounded-2xl"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video key={video} src={video} controls className="w-full rounded-2xl" />
                );
              })}
            </div>
          )}
        </div>
      </article>
    </Shell>
  );
}
