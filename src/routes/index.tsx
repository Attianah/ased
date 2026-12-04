import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { getCatalog } from "@/lib/catalog.functions";
import { money } from "@/lib/money";

export const Route = createFileRoute("/")({
  loader: () => getCatalog(),
  component: Home,
});

function Home() {
  const { products } = Route.useLoaderData();
  return (
    <Shell>
      <section className="mx-auto max-w-6xl px-5 pt-12 pb-8 md:px-8 md:pt-16">
        <h1 className="font-display text-5xl leading-[0.92] font-medium tracking-tight break-words sm:text-6xl md:text-8xl">
          Tech Made Fun
        </h1>
        <p className="mt-6 max-w-md text-lg">
          Phones, tablets, watches, chargers, and creator gear from Ased. Pay with MoMo. Free delivery inside Accra, within 72 hours.
        </p>
        <Link to="/shop" className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 text-sm text-paper">
          Shop the gear
        </Link>
        <img
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80"
          alt="Warm interior"
          className="mt-10 aspect-[16/8] w-full rounded-2xl object-cover"
        />
      </section>
      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-14 sm:grid-cols-3 md:px-8">
          {products.slice(0, 3).map((product) => (
            <Link key={product.id} to="/product/$id" params={{ id: String(product.id) }} className="block">
              <img src={product.imageUrl} alt="" className="aspect-square w-full rounded-2xl object-cover" />
              <h2 className="mt-3 font-display text-2xl">{product.name}</h2>
              <p className="text-sm text-muted">{money(product.price)}</p>
            </Link>
          ))}
        </div>
      </section>
    </Shell>
  );
}
