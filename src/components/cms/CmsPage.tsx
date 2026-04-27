import type { FormEvent } from "react";
import {
  BarChart3,
  Boxes,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Sparkles,
  Tags,
  Trash2,
  Truck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { Category, CmsTab, Order, OrderStatus, Product } from "../../types";
import { money } from "../../utils/formatters";
import { isSupabaseConfigured } from "../../lib/supabase";
import { MetricCard } from "./MetricCard";
import { OrdersTable } from "./OrdersTable";
import { ProductsTable } from "./ProductsTable";

const cmsTabs: Array<{ id: CmsTab; label: string; Icon: LucideIcon }> = [
  { id: "dashboard", label: "Обзор", Icon: LayoutDashboard },
  { id: "products", label: "Товары", Icon: Package },
  { id: "categories", label: "Категории", Icon: Tags },
  { id: "orders", label: "Заказы", Icon: Truck },
  { id: "settings", label: "Настройки", Icon: Settings },
];

type CmsPageProps = {
  cmsTab: CmsTab;
  categories: Category[];
  products: Product[];
  orders: Order[];
  revenue: number;
  lowStockCount: number;
  sessionEmail: string | null;
  connectionState: "demo" | "connected" | "error";
  categoryName: string;
  categoryAccent: string;
  onTabChange: (tab: CmsTab) => void;
  onLogout: () => void;
  onNewProduct: () => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onCategoryNameChange: (value: string) => void;
  onCategoryAccentChange: (value: string) => void;
  onCategorySubmit: (event: FormEvent<HTMLFormElement>) => void;
  onDeleteCategory: (categoryId: string) => void;
  onOrderStatusChange: (orderId: string, status: OrderStatus) => void;
};

export function CmsPage({
  cmsTab,
  categories,
  products,
  orders,
  revenue,
  lowStockCount,
  sessionEmail,
  connectionState,
  categoryName,
  categoryAccent,
  onTabChange,
  onLogout,
  onNewProduct,
  onEditProduct,
  onDeleteProduct,
  onCategoryNameChange,
  onCategoryAccentChange,
  onCategorySubmit,
  onDeleteCategory,
  onOrderStatusChange,
}: CmsPageProps) {
  return (
    <main className="cms-shell">
      <aside className="cms-sidebar" aria-label="CMS navigation">
        <div className="cms-user">
          <UserRound size={20} />
          <span>{sessionEmail ?? "Demo admin"}</span>
        </div>
        {cmsTabs.map(({ id, label, Icon }) => (
          <button
            className={cmsTab === id ? "cms-tab active" : "cms-tab"}
            type="button"
            key={id}
            onClick={() => onTabChange(id)}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
        {sessionEmail && (
          <button className="cms-tab" type="button" onClick={onLogout}>
            <LogOut size={18} />
            Выйти
          </button>
        )}
      </aside>

      <section className="cms-content">
        {cmsTab === "dashboard" && (
          <>
            <div className="cms-heading">
              <div>
                <span className="section-kicker">CMS</span>
                <h1>Панель управления</h1>
              </div>
              <button className="primary-action" type="button" onClick={onNewProduct}>
                <Plus size={18} />
                Товар
              </button>
            </div>

            <div className="metric-grid">
              <MetricCard Icon={BarChart3} label="Выручка" value={money.format(revenue)} />
              <MetricCard Icon={ShoppingBag} label="Заказы" value={String(orders.length)} />
              <MetricCard Icon={Boxes} label="Товары" value={String(products.length)} />
              <MetricCard Icon={Sparkles} label="Низкий остаток" value={String(lowStockCount)} />
            </div>

            <div className="cms-card">
              <div className="cms-card-title">
                <Truck size={19} />
                <h2>Последние заказы</h2>
              </div>
              <OrdersTable orders={orders.slice(0, 5)} onStatusChange={onOrderStatusChange} />
            </div>
          </>
        )}

        {cmsTab === "products" && (
          <>
            <div className="cms-heading">
              <div>
                <span className="section-kicker">Catalog</span>
                <h1>Товары</h1>
              </div>
              <button className="primary-action" type="button" onClick={onNewProduct}>
                <Plus size={18} />
                Товар
              </button>
            </div>

            <div className="cms-card">
              <ProductsTable
                categories={categories}
                products={products}
                onEditProduct={onEditProduct}
                onDeleteProduct={onDeleteProduct}
              />
            </div>
          </>
        )}

        {cmsTab === "categories" && (
          <>
            <div className="cms-heading">
              <div>
                <span className="section-kicker">Catalog</span>
                <h1>Категории</h1>
              </div>
            </div>

            <div className="category-admin-grid">
              <form className="editor-form compact" onSubmit={onCategorySubmit}>
                <label>
                  Название
                  <input
                    type="text"
                    value={categoryName}
                    onChange={(event) => onCategoryNameChange(event.target.value)}
                    required
                  />
                </label>
                <label>
                  Цвет
                  <input
                    type="color"
                    value={categoryAccent}
                    onChange={(event) => onCategoryAccentChange(event.target.value)}
                  />
                </label>
                <button className="primary-action full" type="submit">
                  <Plus size={18} />
                  Добавить
                </button>
              </form>

              <div className="category-list">
                {categories.map((category) => (
                  <div className="category-row" key={category.id}>
                    <span style={{ backgroundColor: category.accent }} />
                    <div>
                      <strong>{category.name}</strong>
                      <small>{category.slug}</small>
                    </div>
                    <button
                      className="icon-button danger"
                      type="button"
                      onClick={() => onDeleteCategory(category.id)}
                      aria-label="Удалить категорию"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {cmsTab === "orders" && (
          <>
            <div className="cms-heading">
              <div>
                <span className="section-kicker">Sales</span>
                <h1>Заказы</h1>
              </div>
            </div>
            <div className="cms-card">
              <OrdersTable orders={orders} onStatusChange={onOrderStatusChange} />
            </div>
          </>
        )}

        {cmsTab === "settings" && (
          <>
            <div className="cms-heading">
              <div>
                <span className="section-kicker">System</span>
                <h1>Настройки</h1>
              </div>
            </div>
            <div className="settings-grid">
              <div className="settings-row">
                <span>Подключение</span>
                <strong>{connectionState === "connected" ? "Supabase" : "Demo"}</strong>
              </div>
              <div className="settings-row">
                <span>URL</span>
                <strong>{isSupabaseConfigured ? "VITE_SUPABASE_URL" : "Не задан"}</strong>
              </div>
              <div className="settings-row">
                <span>Auth</span>
                <strong>{sessionEmail ?? "Demo admin"}</strong>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
