export type ProductStatus = "draft" | "published" | "archived";
export type OrderStatus = "new" | "paid" | "packed" | "shipped" | "cancelled";

export type Category = {
  id: string;
  name: string;
  slug: string;
  accent: string;
  created_at?: string;
};

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  sku: string;
  stock: number;
  status: ProductStatus;
  image_url: string;
  age_range: string;
  color: string;
  created_at: string;
  updated_at?: string;
};

export type Order = {
  id: string;
  customer_name: string;
  customer_email: string;
  total: number;
  items_count: number;
  status: OrderStatus;
  created_at: string;
};

export type CartLine = {
  productId: string;
  quantity: number;
};

export type CmsTab = "dashboard" | "products" | "categories" | "orders" | "settings";
