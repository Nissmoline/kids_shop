import type { Category, Order, Product } from "../types";

export function makeId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${prefix}-${Date.now()}`;
}

export function slugify(value: string) {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/[^a-zа-я0-9]+/gi, "-")
      .replace(/^-+|-+$/g, "") || `item-${Date.now()}`
  );
}

export function normalizeProduct(product: Product): Product {
  return {
    ...product,
    price: Number(product.price),
    compare_at_price:
      product.compare_at_price === null || product.compare_at_price === undefined
        ? null
        : Number(product.compare_at_price),
    stock: Number(product.stock),
  };
}

export function normalizeOrder(order: Order): Order {
  return {
    ...order,
    total: Number(order.total),
    items_count: Number(order.items_count),
  };
}

export function createProduct(categories: Category[]): Product {
  return {
    id: makeId("prod"),
    category_id: categories[0]?.id ?? null,
    name: "",
    slug: "",
    description: "",
    price: 0,
    compare_at_price: null,
    sku: `TW-${Math.floor(1000 + Math.random() * 9000)}`,
    stock: 0,
    status: "draft",
    image_url:
      "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&q=80",
    age_range: "",
    color: "",
    created_at: new Date().toISOString(),
  };
}
