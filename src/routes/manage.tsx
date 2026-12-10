import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";
import {
  claimStore,
  deskRole,
  getCatalog,
  removeCategory,
  removeProduct,
  saveCategory,
  saveProduct,
  saveSettings,
  type Product,
} from "@/lib/catalog.functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { categoryDepth, categoryLabel, money } from "@/lib/money";

export const Route = createFileRoute("/manage")({
  loader: () => getCatalog(),
  component: Manage,
});

function message(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function Manage() {
  const catalog = Route.useLoaderData();
  const { user, isPending } = useCurrentUserState();
  const [role, setRole] = useState<"pending" | "owner" | "blocked" | "claim">("pending");
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);

  useEffect(() => {
    if (!user) return;
    let live = true;
    deskRole()
      .then((next) => {
        if (!live) return;
        setRole(next.isOwner ? "owner" : next.hasOwner ? "blocked" : "claim");
      })
      .catch(() => {
        if (live) setRole("blocked");
      });
    return () => {
      live = false;
    };
  }, [user, catalog.pay.hasOwner]);

  async function run(task: () => Promise<unknown>) {
    setNotice("");
    try {
      await task();
      await router.invalidate({ sync: true });
    } catch (error) {
      setNotice(message(error));
    }
  }

  if (isPending || (user && role === "pending")) {
    return (
      <Shell>
        <p className="px-5 py-16">Checking who is signed in…</p>
      </Shell>
    );
  }

  if (!user) {
    return (
      <Shell>
        <section className="mx-auto max-w-lg px-5 py-16">
          <h1 className="font-display text-5xl">Sign in</h1>
          <p className="mt-4 text-muted">This page is not part of the shop.</p>
          <Link to="/login" className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 text-sm text-paper">
            Sign in
          </Link>
        </section>
      </Shell>
    );
  }

  if (role === "blocked") {
    return (
      <Shell>
        <section className="mx-auto max-w-lg px-5 py-16">
          <h1 className="font-display text-5xl">Not available</h1>
          <p className="mt-4 text-muted">Only the Ased owner can open this page.</p>
          <Link to="/shop" className="mt-6 inline-block text-sm underline">
            Back to the shop
          </Link>
        </section>
      </Shell>
    );
  }

  if (role === "claim") {
    return (
      <Shell>
        <section className="mx-auto max-w-lg px-5 py-16">
          <h1 className="font-display text-5xl">Claim Ased</h1>
          <p className="mt-4 text-muted">
            Signed in as {user.primaryEmail || user.displayName}. The first person to claim the shop becomes the only one who can edit it.
          </p>
          {notice && <p className="mt-4 text-sm">{notice}</p>}
          <button
            type="button"
            className="mt-6 rounded-full bg-ink px-6 py-3 text-sm text-paper"
            onClick={() => run(() => claimStore())}
          >
            This is my shop
          </button>
        </section>
      </Shell>
    );
  }

  return (
    <Shell>
      <section className="mx-auto max-w-3xl space-y-12 px-5 py-12">
        <div>
          <h1 className="font-display text-5xl">Owner desk</h1>
          <p className="mt-2 text-sm text-muted">
            Create categories up to three levels, then add products with a picture, a price in cedis, and optional extra photos.
          </p>
          {notice && <p className="mt-3 text-sm">{notice}</p>}
        </div>

        <SettingsForm
          momoNumber={catalog.pay.momoNumber}
          momoName={catalog.pay.momoName}
          whatsappNumber={catalog.pay.whatsappNumber}
          onSave={(input) => run(() => saveSettings({ data: input }))}
        />

        <Categories
          categories={catalog.categories}
          onAdd={(name, parentId) => run(() => saveCategory({ data: { name, parentId } }))}
          onRemove={(id) => run(() => removeCategory({ data: { id } }))}
        />

        <ProductForm
          key={editing?.id ?? "new"}
          categories={catalog.categories}
          initial={editing}
          onClear={() => setEditing(null)}
          onSave={(input) =>
            run(async () => {
              await saveProduct({ data: input });
              setEditing(null);
            })
          }
        />

        <ul className="divide-y divide-line">
          {catalog.products.map((product) => (
            <li key={product.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium">{product.name}</p>
                <p className="text-sm text-muted">
                  {categoryLabel(catalog.categories, product.categoryId)} · {money(product.price)}
                </p>
              </div>
              <div className="flex gap-3 text-sm">
                <button type="button" className="underline" onClick={() => setEditing(product)}>
                  Edit
                </button>
                <button type="button" className="underline" onClick={() => run(() => removeProduct({ data: { id: product.id } }))}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}

function SettingsForm({
  momoNumber,
  momoName,
  whatsappNumber,
  onSave,
}: {
  momoNumber: string;
  momoName: string;
  whatsappNumber: string;
  onSave: (input: { momoNumber: string; momoName: string; whatsappNumber: string }) => void;
}) {
  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        onSave({
          momoNumber: String(form.get("momoNumber") ?? ""),
          momoName: String(form.get("momoName") ?? ""),
          whatsappNumber: String(form.get("whatsappNumber") ?? ""),
        });
      }}
    >
      <h2 className="font-display text-3xl">Telecel Cash and WhatsApp</h2>
      <p className="text-sm text-muted">Buyers pay this Telecel Cash number. Orders and payment notes open your WhatsApp.</p>
      <input name="momoNumber" defaultValue={momoNumber} placeholder="Telecel Cash number" className="h-12 w-full rounded-full border border-ink bg-transparent px-4" />
      <input name="momoName" defaultValue={momoName} placeholder="Name on the Telecel Cash account" className="h-12 w-full rounded-full border border-ink bg-transparent px-4" />
      <input name="whatsappNumber" defaultValue={whatsappNumber} placeholder="Your WhatsApp number, e.g. 0244000000" className="h-12 w-full rounded-full border border-ink bg-transparent px-4" />
      <button type="submit" className="rounded-full bg-ink px-5 py-3 text-sm text-paper">
        Save payment details
      </button>
    </form>
  );
}

function Categories({
  categories,
  onAdd,
  onRemove,
}: {
  categories: { id: number; name: string; parentId: number | null }[];
  onAdd: (name: string, parentId: number | null) => void;
  onRemove: (id: number) => void;
}) {
  const parents = categories.filter((category) => categoryDepth(categories, category.id) < 3);
  return (
    <div>
      <h2 className="font-display text-3xl">Categories</h2>
      <p className="mt-2 text-sm text-muted">Main category, then a subcategory, then a sub-subcategory if you need one.</p>
      <form
        className="mt-3 flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const parent = String(form.get("parent") ?? "");
          onAdd(String(form.get("name") ?? ""), parent ? Number(parent) : null);
          event.currentTarget.reset();
        }}
      >
        <input required name="name" placeholder="New category" className="h-12 flex-1 rounded-full border border-ink bg-transparent px-4" />
        <select name="parent" className="h-12 rounded-full border border-ink bg-paper px-3">
          <option value="">Main category</option>
          {parents.map((category) => (
            <option key={category.id} value={category.id}>
              Under {categoryLabel(categories, category.id)}
            </option>
          ))}
        </select>
        <button type="submit" className="h-12 rounded-full bg-ink px-5 text-sm text-paper">
          Add
        </button>
      </form>
      <ul className="mt-4 space-y-2 text-sm">
        {categories.map((category) => (
          <li key={category.id} className="flex justify-between gap-3">
            <span>{categoryLabel(categories, category.id)}</span>
            <button type="button" className="underline" onClick={() => onRemove(category.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductForm({
  categories,
  initial,
  onSave,
  onClear,
}: {
  categories: { id: number; name: string; parentId: number | null }[];
  initial: Product | null;
  onSave: (input: {
    id?: number;
    name: string;
    price: number;
    description: string;
    categoryId: number;
    imageUrl: string;
    gallery: string;
    videos: string;
  }) => void;
  onClear: () => void;
}) {
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [fileNote, setFileNote] = useState("");

  function onFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 600_000) {
      setFileNote("That picture is over 600KB. Paste an https link instead.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(String(reader.result ?? ""));
      setFileNote("Picture attached.");
    };
    reader.readAsDataURL(file);
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        onSave({
          id: initial?.id,
          name: String(form.get("name") ?? ""),
          price: Number(form.get("price")),
          description: String(form.get("description") ?? ""),
          categoryId: Number(form.get("categoryId")),
          imageUrl,
          gallery: String(form.get("gallery") ?? ""),
          videos: String(form.get("videos") ?? ""),
        });
      }}
    >
      <h2 className="font-display text-3xl">{initial ? "Edit product" : "New product"}</h2>
      <input required name="name" defaultValue={initial?.name} placeholder="Name" className="h-12 w-full rounded-full border border-ink bg-transparent px-4" />
      <input required name="price" type="number" min="1" step="0.01" defaultValue={initial?.price} placeholder="Price in cedis" className="h-12 w-full rounded-full border border-ink bg-transparent px-4" />
      <select required name="categoryId" defaultValue={initial?.categoryId ?? ""} className="h-12 w-full rounded-full border border-ink bg-paper px-4">
        <option value="" disabled>
          Category
        </option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {categoryLabel(categories, category.id)}
          </option>
        ))}
      </select>
      <textarea name="description" defaultValue={initial?.description} placeholder="Description (optional)" className="min-h-28 w-full rounded-2xl border border-ink bg-transparent px-4 py-3" />
      <input
        value={imageUrl.startsWith("data:") ? "" : imageUrl}
        onChange={(event) => setImageUrl(event.target.value)}
        placeholder="Main picture https link"
        className="h-12 w-full rounded-full border border-ink bg-transparent px-4"
      />
      <label className="block text-sm">
        Or upload a picture under 600KB
        <input type="file" accept="image/*" className="mt-2 block" onChange={(event) => onFile(event.target.files?.[0])} />
      </label>
      {fileNote && <p className="text-sm text-muted">{fileNote}</p>}
      <textarea name="gallery" defaultValue={initial?.gallery.join("\n")} placeholder="More pictures, one https link per line" className="min-h-24 w-full rounded-2xl border border-ink bg-transparent px-4 py-3" />
      <textarea name="videos" defaultValue={initial?.videos.join("\n")} placeholder="YouTube or video links, one https URL per line" className="min-h-24 w-full rounded-2xl border border-ink bg-transparent px-4 py-3" />
      <div className="flex gap-3">
        <button type="submit" className="rounded-full bg-ink px-5 py-3 text-sm text-paper">
          Save product
        </button>
        {initial && (
          <button type="button" className="text-sm underline" onClick={onClear}>
            Cancel edit
          </button>
        )}
      </div>
    </form>
  );
}
