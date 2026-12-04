import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";
import { quoteCart, getCatalog, type Product, type StorePay } from "@/lib/catalog.functions";
import { useCart } from "@/lib/cart";
import { categoryLabel, money, qualifiesForFreeAccraDelivery, whatsappHref } from "@/lib/money";

export const Route = createFileRoute("/checkout")({ component: CartPage });

function CartPage() {
  const lines = useCart((state) => state.lines);
  const setQty = useCart((state) => state.setQty);
  const clear = useCart((state) => state.clear);
  const [rows, setRows] = useState<Product[]>([]);
  const [pay, setPay] = useState<StorePay | null>(null);
  const [categories, setCategories] = useState<{ id: number; name: string; parentId: number | null }[]>([]);
  const [buyerName, setBuyerName] = useState("");
  const [buyerWhatsapp, setBuyerWhatsapp] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let live = true;
    quoteCart({ data: { ids: lines.map((line) => line.id) } }).then((result) => {
      if (!live) return;
      setRows(result.products);
      setPay(result.pay);
    });
    return () => {
      live = false;
    };
  }, [lines]);

  useEffect(() => {
    let live = true;
    getCatalog().then((catalog) => {
      if (live) setCategories(catalog.categories);
    });
    return () => {
      live = false;
    };
  }, []);

  const quoted = lines
    .map((line) => {
      const product = rows.find((row) => row.id === line.id);
      return product ? { product, qty: line.qty } : null;
    })
    .filter((line): line is { product: Product; qty: number } => line != null);
  const total = quoted.reduce((sum, line) => sum + line.product.price * line.qty, 0);

  function message(kind: "order" | "paid") {
    const items = quoted.map((line) => {
      const path = categories.length
        ? categoryLabel(categories, line.product.categoryId)
        : "";
      const free = qualifiesForFreeAccraDelivery(path ? path.split(" / ") : []);
      return [
        `- ${line.product.name} x${line.qty} — ${money(line.product.price * line.qty)}`,
        path ? `  Category: ${path}` : "",
        line.product.imageUrl ? `  Picture: ${line.product.imageUrl}` : "",
        free ? "  Delivery: free in Accra (phone or laptop)." : "  Delivery: paid separately, or collect at GCTU.",
      ]
        .filter(Boolean)
        .join("\n");
    });
    return [
      kind === "order" ? "New Ased cart order" : "Buyer says Telecel Cash payment is done for this cart",
      "",
      ...items,
      "",
      `Total: ${money(total)}`,
      `Buyer: ${buyerName.trim() || "Not given"}`,
      `Buyer WhatsApp: ${buyerWhatsapp.trim()}`,
    ].join("\n");
  }

  function send(kind: "order" | "paid") {
    if (!pay?.whatsappNumber) return;
    window.open(whatsappHref(pay.whatsappNumber, message(kind)), "_blank", "noopener,noreferrer");
  }

  function purchase() {
    if (!pay?.whatsappNumber || !buyerWhatsapp.trim() || quoted.length === 0) return;
    send("order");
    setOpen(true);
  }

  return (
    <Shell>
      <section className="mx-auto max-w-xl px-5 py-12">
        <h1 className="font-display text-5xl tracking-tight">Cart</h1>
        <p className="mt-3 text-muted">Everything here is sent together in one WhatsApp message.</p>
        {quoted.length === 0 ? (
          <p className="mt-8">
            The cart is empty. <Link to="/shop" className="underline">Visit the shop</Link>
          </p>
        ) : (
          <ul className="mt-8 divide-y divide-line">
            {quoted.map((line) => (
              <li key={line.product.id} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-medium">{line.product.name}</p>
                  <p className="text-sm text-muted">{money(line.product.price)} each</p>
                </div>
                <div className="text-right">
                  <p>{money(line.product.price * line.qty)}</p>
                  <div className="mt-1 inline-flex items-center text-sm">
                    <button type="button" className="size-8" aria-label="Less" onClick={() => setQty(line.product.id, line.qty - 1)}>
                      −
                    </button>
                    <span>{line.qty}</span>
                    <button type="button" className="size-8" aria-label="More" onClick={() => setQty(line.product.id, line.qty + 1)}>
                      +
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 flex justify-between text-lg">
          <span>Total</span>
          <span>{money(total)}</span>
        </p>
        <input
          value={buyerName}
          onChange={(event) => setBuyerName(event.target.value)}
          placeholder="Your name (optional)"
          className="mt-6 h-12 w-full rounded-full border border-ink bg-transparent px-4"
        />
        <input
          value={buyerWhatsapp}
          onChange={(event) => setBuyerWhatsapp(event.target.value)}
          placeholder="Your WhatsApp number"
          className="mt-3 h-12 w-full rounded-full border border-ink bg-transparent px-4"
        />
        <p className="mt-4 text-sm text-muted">
          Free delivery inside Accra is only for phones and laptops. Anything else, or outside Accra, is paid separately or collected on the GCTU campus.
        </p>
        {!pay?.momoNumber && (
          <p className="mt-3 text-sm text-muted">
            Ased has not put a Telecel Cash number on the site yet, so the pay step cannot show where to send the money.
          </p>
        )}
        <button
          type="button"
          disabled={!pay?.whatsappNumber || !pay.momoNumber || quoted.length === 0 || buyerWhatsapp.trim().length < 8}
          onClick={purchase}
          className="mt-4 h-12 w-full rounded-full bg-ink text-sm text-paper disabled:opacity-40"
        >
          Send cart on WhatsApp
        </button>
      </section>
      {open && pay && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 px-5">
          <div className="w-full max-w-md rounded-3xl bg-paper p-6">
            <h2 className="font-display text-3xl">Pay with Telecel Cash</h2>
            <p className="mt-3 text-sm text-muted">The full cart, quantities, totals, and picture links just opened in WhatsApp.</p>
            <p className="mt-4 text-2xl tracking-wide">{pay.momoNumber}</p>
            {pay.momoName && <p className="text-muted">Account name: {pay.momoName}</p>}
            <p className="mt-2 text-lg">Send {money(total)}</p>
            <p className="mt-3 text-sm text-muted">
              Pay in Telecel Cash the usual way, then come back and tap done. Within one hour of the money arriving, you get a confirmation on the WhatsApp number you entered.
            </p>
            <button
              type="button"
              className="mt-5 h-11 w-full rounded-full bg-ink text-sm text-paper"
              onClick={() => {
                send("paid");
                clear();
                setOpen(false);
              }}
            >
              Done with payment
            </button>
            <button type="button" className="mt-2 h-11 w-full text-sm underline" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </Shell>
  );
}
