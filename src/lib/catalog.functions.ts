import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { ASED_PHONE } from "@/lib/money";

export type Category = { id: number; name: string; parentId: number | null };
export type Product = {
  id: number;
  name: string;
  price: number;
  description: string;
  categoryId: number;
  imageUrl: string;
  gallery: string[];
  videos: string[];
};
export type StorePay = {
  momoNumber: string;
  momoName: string;
  whatsappNumber: string;
  hasOwner: boolean;
};

type ProductRow = {
  id: number;
  name: string;
  price: number | string;
  description: string;
  category_id: number;
  image_url: string;
  gallery: string;
  videos: string;
};

function lines(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function toProduct(row: ProductRow): Product {
  return {
    id: Number(row.id),
    name: row.name,
    price: Number(row.price),
    description: row.description,
    categoryId: Number(row.category_id),
    imageUrl: row.image_url,
    gallery: lines(row.gallery),
    videos: lines(row.videos),
  };
}

const imageRule = z
  .string()
  .max(700_000)
  .refine(
    (value) => value === "" || value.startsWith("https://") || value.startsWith("data:image/"),
    "Pictures must be an https link or an uploaded image.",
  );

const httpsList = z
  .string()
  .max(8000)
  .refine(
    (value) => lines(value).every((line) => line.startsWith("https://")),
    "Extra pictures and videos must be https links, one per line.",
  );

const productInput = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1).max(120),
  price: z.number().positive().max(1_000_000),
  description: z.string().trim().max(4000),
  categoryId: z.number().int().positive(),
  imageUrl: imageRule,
  gallery: httpsList,
  videos: httpsList,
});

async function assertOwner(userId: string) {
  const sql = await getSql();
  const rows = await sql<{ owner_user_id: string | null }>`
    select owner_user_id from store_settings where id = 1
  `;
  if (!rows[0]?.owner_user_id || rows[0].owner_user_id !== userId) {
    throw new Error("Only the Ased owner can change the shop.");
  }
  return sql;
}

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await getSql();
  const categories = await sql<{ id: number; name: string; parent_id: number | null }>`
    select id, name, parent_id from categories order by name
  `;
  const products = await sql<ProductRow>`
    select id, name, price::float8 as price, description, category_id, image_url, gallery, videos
    from products
    order by created_at desc, id desc
  `;
  const settings = await sql<{
    momo_number: string;
    momo_name: string;
    whatsapp_number: string;
    owner_user_id: string | null;
  }>`
    select momo_number, momo_name, whatsapp_number, owner_user_id from store_settings where id = 1
  `;
  const row = settings[0];
  return {
    categories: categories.map((category) => ({
      id: Number(category.id),
      name: category.name,
      parentId: category.parent_id == null ? null : Number(category.parent_id),
    })) satisfies Category[],
    products: products.map(toProduct),
    pay: {
      momoNumber: row?.momo_number ?? "",
      momoName: row?.momo_name ?? "",
      whatsappNumber: row?.whatsapp_number || ASED_PHONE,
      hasOwner: Boolean(row?.owner_user_id),
    } satisfies StorePay,
  };
});

export const getProduct = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const sql = await getSql();
    const products = await sql<ProductRow>`
      select id, name, price::float8 as price, description, category_id, image_url, gallery, videos
      from products where id = ${data.id}
    `;
    const product = products[0];
    if (!product) return null;
    const categories = await sql<{ id: number; name: string; parent_id: number | null }>`
      select id, name, parent_id from categories
    `;
    return {
      product: toProduct(product),
      categories: categories.map((category) => ({
        id: Number(category.id),
        name: category.name,
        parentId: category.parent_id == null ? null : Number(category.parent_id),
      })) satisfies Category[],
      pay: await payOnly(),
    };
  });

export const quoteCart = createServerFn({ method: "GET" })
  .validator(z.object({ ids: z.array(z.number().int().positive()).max(40) }))
  .handler(async ({ data }) => {
    if (data.ids.length === 0) {
    return { products: [] as Product[], pay: await payOnly() };
  }
  const catalog = await getCatalog();
  const wanted = new Set(data.ids);
  return {
    products: catalog.products.filter((product) => wanted.has(product.id)),
    pay: catalog.pay,
  };
  });

async function payOnly(): Promise<StorePay> {
  const sql = await getSql();
  const settings = await sql<{
    momo_number: string;
    momo_name: string;
    whatsapp_number: string;
    owner_user_id: string | null;
  }>`
    select momo_number, momo_name, whatsapp_number, owner_user_id from store_settings where id = 1
  `;
  const row = settings[0];
  return {
    momoNumber: row?.momo_number ?? "",
    momoName: row?.momo_name ?? "",
    whatsappNumber: row?.whatsapp_number || ASED_PHONE,
    hasOwner: Boolean(row?.owner_user_id),
  };
}

export const deskRole = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ owner_user_id: string | null }>`
      select owner_user_id from store_settings where id = 1
    `;
    const ownerId = rows[0]?.owner_user_id ?? null;
    return { isOwner: ownerId === context.userId, hasOwner: Boolean(ownerId) };
  });

export const claimStore = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ owner_user_id: string | null }>`
      select owner_user_id from store_settings where id = 1
    `;
    if (rows[0]?.owner_user_id) throw new Error("Ased already has an owner.");
    await sql`update store_settings set owner_user_id = ${context.userId} where id = 1`;
    return { ok: true as const };
  });

export const saveSettings = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      momoNumber: z.string().trim().max(24),
      momoName: z.string().trim().max(80),
      whatsappNumber: z.string().trim().max(24),
    }),
  )
  .handler(async ({ data, context }) => {
    const sql = await assertOwner(context.userId);
    await sql`
      update store_settings
      set momo_number = ${data.momoNumber},
          momo_name = ${data.momoName},
          whatsapp_number = ${data.whatsappNumber}
      where id = 1
    `;
    return { ok: true as const };
  });

export const saveCategory = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      name: z.string().trim().min(1).max(60),
      parentId: z.number().int().positive().nullable(),
    }),
  )
  .handler(async ({ data, context }) => {
    const sql = await assertOwner(context.userId);
    if (data.parentId) {
      const tree = await sql<{ id: number; parent_id: number | null }>`
        select id, parent_id from categories
      `;
      let lookId: number | null = data.parentId;
      let depth = 0;
      const seen = new Set<number>();
      while (lookId != null) {
        if (seen.has(lookId)) throw new Error("That category does not exist.");
        seen.add(lookId);
        const found = tree.find((item) => Number(item.id) === lookId);
        if (!found) throw new Error("That category does not exist.");
        depth += 1;
        lookId = found.parent_id == null ? null : Number(found.parent_id);
      }
      if (depth >= 3) throw new Error("Categories only go three levels deep.");
    }
    await sql`
      insert into categories (name, parent_id) values (${data.name}, ${data.parentId})
    `;
    return { ok: true as const };
  });

export const removeCategory = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data, context }) => {
    const sql = await assertOwner(context.userId);
    const kids = await sql<{ n: number }>`
      select count(*)::int as n from categories where parent_id = ${data.id}
    `;
    const used = await sql<{ n: number }>`
      select count(*)::int as n from products where category_id = ${data.id}
    `;
    if (Number(kids[0]?.n) > 0) throw new Error("Remove its subcategories first.");
    if (Number(used[0]?.n) > 0) throw new Error("Move or delete the products in this category first.");
    await sql`delete from categories where id = ${data.id}`;
    return { ok: true as const };
  });

export const saveProduct = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(productInput)
  .handler(async ({ data, context }) => {
    const sql = await assertOwner(context.userId);
    const category = await sql<{ id: number }>`select id from categories where id = ${data.categoryId}`;
    if (!category[0]) throw new Error("Pick a category that exists.");
    if (data.id) {
      const updated = await sql<{ id: number }>`
        update products
        set name = ${data.name},
            price = ${data.price},
            description = ${data.description},
            category_id = ${data.categoryId},
            image_url = ${data.imageUrl},
            gallery = ${data.gallery},
            videos = ${data.videos}
        where id = ${data.id}
        returning id
      `;
      if (!updated[0]) throw new Error("That product is gone.");
      return { id: Number(updated[0].id) };
    }
    const created = await sql<{ id: number }>`
      insert into products (name, price, description, category_id, image_url, gallery, videos)
      values (
        ${data.name},
        ${data.price},
        ${data.description},
        ${data.categoryId},
        ${data.imageUrl},
        ${data.gallery},
        ${data.videos}
      )
      returning id
    `;
    return { id: Number(created[0].id) };
  });

export const removeProduct = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data, context }) => {
    const sql = await assertOwner(context.userId);
    await sql`delete from products where id = ${data.id}`;
    return { ok: true as const };
  });
