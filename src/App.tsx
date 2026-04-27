import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, X } from "lucide-react";
import { AdminAccessDenied } from "./components/auth/AdminAccessDenied";
import { AdminAuthPage } from "./components/auth/AdminAuthPage";
import { CustomerAccountPage } from "./components/auth/CustomerAccountPage";
import { CustomerAuthPage } from "./components/auth/CustomerAuthPage";
import { LoadingScreen } from "./components/auth/LoadingScreen";
import { CmsPage } from "./components/cms/CmsPage";
import { ProductEditor } from "./components/cms/ProductEditor";
import { AppHeader } from "./components/layout/AppHeader";
import { ShopPage } from "./components/shop/ShopPage";
import { demoCategories, demoOrders, demoProducts } from "./data/demoData";
import { useAuth } from "./hooks/useAuth";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import type { CartLine, Category, CmsTab, Order, OrderStatus, Product } from "./types";
import { createProduct, makeId, normalizeOrder, normalizeProduct, slugify } from "./utils/products";
import { pathForRoute, routeFromPath, type AppRoute } from "./utils/routing";

export default function App() {
  const auth = useAuth();
  const [route, setRoute] = useState<AppRoute>(() => routeFromPath(window.location.pathname));
  const [categories, setCategories] = useState<Category[]>(demoCategories);
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [orders, setOrders] = useState<Order[]>(isSupabaseConfigured ? [] : demoOrders);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cmsTab, setCmsTab] = useState<CmsTab>("dashboard");
  const [productDraft, setProductDraft] = useState<Product | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryAccent, setCategoryAccent] = useState("#a8c6b9");
  const [connectionState, setConnectionState] = useState<"demo" | "connected" | "error">(
    isSupabaseConfigured ? "connected" : "demo",
  );

  useEffect(() => {
    function syncRoute() {
      setRoute(routeFromPath(window.location.pathname));
    }

    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;

    let active = true;

    async function loadStoreData() {
      const [categoryResult, productResult] = await Promise.all([
        client.from("categories").select("*").order("name", { ascending: true }),
        client.from("products").select("*").order("created_at", { ascending: false }),
      ]);

      if (categoryResult.error || productResult.error) {
        throw categoryResult.error ?? productResult.error;
      }

      if (!active) return;

      setCategories((categoryResult.data ?? demoCategories) as Category[]);
      setProducts(((productResult.data ?? demoProducts) as Product[]).map(normalizeProduct));

      if (auth.isAdmin) {
        const orderResult = await client
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false });

        if (orderResult.error) throw orderResult.error;
        if (active) setOrders(((orderResult.data ?? []) as Order[]).map(normalizeOrder));
      } else {
        setOrders([]);
      }

      setConnectionState("connected");
    }

    loadStoreData().catch(() => {
      if (!active) return;
      setConnectionState("error");
      setNotice("Supabase недоступен или схема не обновлена, открыт демо-режим.");
      setCategories(demoCategories);
      setProducts(demoProducts);
      setOrders(auth.isAdmin ? demoOrders : []);
    });

    return () => {
      active = false;
    };
  }, [auth.isAdmin]);

  useEffect(() => {
    if (route === "customer-auth" && auth.user) {
      navigate("account", true);
    }

    if (route === "admin-auth" && auth.user && auth.isAdmin) {
      navigate("cms", true);
    }
  }, [auth.isAdmin, auth.user, route]);

  const publishedProducts = useMemo(
    () => products.filter((product) => product.status === "published"),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return publishedProducts.filter((product) => {
      const matchesCategory = selectedCategory === "all" || product.category_id === selectedCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [publishedProducts, search, selectedCategory]);

  const cartLines = useMemo(
    () =>
      cart.flatMap((line) => {
        const product = products.find((item) => item.id === line.productId);
        return product ? [{ ...line, product }] : [];
      }),
    [cart, products],
  );

  const cartTotal = cartLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const cartQuantity = cart.reduce((sum, line) => sum + line.quantity, 0);
  const lowStockCount = products.filter((product) => product.stock > 0 && product.stock <= 10).length;
  const revenue = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  function navigate(nextRoute: AppRoute, replace = false) {
    const path = pathForRoute(nextRoute);

    if (replace) {
      window.history.replaceState({}, "", path);
    } else {
      window.history.pushState({}, "", path);
    }

    setRoute(nextRoute);
  }

  function scrollToCatalog() {
    navigate("shop");
    window.setTimeout(() => {
      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  function selectCategory(categoryId: string) {
    setSelectedCategory(categoryId);
    scrollToCatalog();
  }

  function addToCart(productId: string) {
    setCart((current) => {
      const existing = current.find((line) => line.productId === productId);

      if (existing) {
        return current.map((line) =>
          line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }

      return [...current, { productId, quantity: 1 }];
    });
  }

  function changeCartQuantity(productId: string, delta: number) {
    setCart((current) =>
      current
        .map((line) =>
          line.productId === productId
            ? { ...line, quantity: Math.max(0, line.quantity + delta) }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }

  function openNewProduct() {
    setProductDraft(createProduct(categories));
  }

  function openExistingProduct(product: Product) {
    setProductDraft({ ...product });
  }

  async function handleProductSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!productDraft) return;

    const productToSave = normalizeProduct({
      ...productDraft,
      slug: productDraft.slug || slugify(productDraft.name),
      updated_at: new Date().toISOString(),
    });

    setIsSaving(true);

    try {
      if (supabase) {
        const { data, error } = await supabase
          .from("products")
          .upsert(productToSave)
          .select()
          .single();

        if (error) throw error;
        const savedProduct = normalizeProduct(data as Product);

        setProducts((current) => {
          const exists = current.some((product) => product.id === savedProduct.id);
          return exists
            ? current.map((product) => (product.id === savedProduct.id ? savedProduct : product))
            : [savedProduct, ...current];
        });
      } else {
        setProducts((current) => {
          const exists = current.some((product) => product.id === productToSave.id);
          return exists
            ? current.map((product) => (product.id === productToSave.id ? productToSave : product))
            : [productToSave, ...current];
        });
      }

      setNotice("Товар сохранен.");
      setProductDraft(null);
    } catch {
      setNotice("Не удалось сохранить товар. Проверь права администратора в Supabase.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteProduct(productId: string) {
    try {
      if (supabase) {
        const { error } = await supabase.from("products").delete().eq("id", productId);
        if (error) throw error;
      }

      setProducts((current) => current.filter((product) => product.id !== productId));
      setCart((current) => current.filter((line) => line.productId !== productId));
      setNotice("Товар удален.");
    } catch {
      setNotice("Не удалось удалить товар.");
    }
  }

  async function handleCategorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = categoryName.trim();
    if (!trimmedName) return;

    const category: Category = {
      id: makeId("cat"),
      name: trimmedName,
      slug: slugify(trimmedName),
      accent: categoryAccent,
    };

    try {
      if (supabase) {
        const { data, error } = await supabase
          .from("categories")
          .insert(category)
          .select()
          .single();

        if (error) throw error;
        setCategories((current) => [...current, data as Category]);
      } else {
        setCategories((current) => [...current, category]);
      }

      setCategoryName("");
      setNotice("Категория добавлена.");
    } catch {
      setNotice("Не удалось добавить категорию.");
    }
  }

  async function deleteCategory(categoryId: string) {
    try {
      if (supabase) {
        const { error } = await supabase.from("categories").delete().eq("id", categoryId);
        if (error) throw error;
      }

      setCategories((current) => current.filter((category) => category.id !== categoryId));
      setProducts((current) =>
        current.map((product) =>
          product.category_id === categoryId ? { ...product, category_id: null } : product,
        ),
      );
      setNotice("Категория удалена.");
    } catch {
      setNotice("Не удалось удалить категорию.");
    }
  }

  async function updateOrderStatus(orderId: string, status: OrderStatus) {
    try {
      if (supabase) {
        const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
        if (error) throw error;
      }

      setOrders((current) =>
        current.map((order) => (order.id === orderId ? { ...order, status } : order)),
      );
    } catch {
      setNotice("Не удалось обновить заказ.");
    }
  }

  async function logoutCustomer() {
    await auth.signOut();
    navigate("shop", true);
  }

  async function logoutAdmin() {
    await auth.signOut();
    navigate("admin-auth", true);
  }

  function renderRoute() {
    if (route === "customer-auth") {
      return (
        <CustomerAuthPage
          onSignIn={auth.signIn}
          onSignUp={auth.signUpCustomer}
          onSuccess={() => navigate("account", true)}
          onNotice={setNotice}
        />
      );
    }

    if (route === "account") {
      if (!auth.user) {
        return (
          <CustomerAuthPage
            onSignIn={auth.signIn}
            onSignUp={auth.signUpCustomer}
            onSuccess={() => navigate("account", true)}
            onNotice={setNotice}
          />
        );
      }

      return <CustomerAccountPage email={auth.email ?? ""} onLogout={logoutCustomer} />;
    }

    if (route === "admin-auth" || route === "cms") {
      if (auth.isAuthLoading || (auth.user && auth.isAdminLoading)) {
        return <LoadingScreen />;
      }

      if (!isSupabaseConfigured) {
        return <AdminAuthPage onSignIn={auth.signIn} onNotice={setNotice} />;
      }

      if (isSupabaseConfigured && !auth.user) {
        return <AdminAuthPage onSignIn={auth.signIn} onNotice={setNotice} />;
      }

      if (isSupabaseConfigured && auth.user && !auth.isAdmin) {
        return (
          <AdminAccessDenied
            email={auth.email ?? ""}
            adminError={auth.adminError}
            onLogout={logoutAdmin}
          />
        );
      }

      return (
        <CmsPage
          cmsTab={cmsTab}
          categories={categories}
          products={products}
          orders={orders}
          revenue={revenue}
          lowStockCount={lowStockCount}
          sessionEmail={auth.email}
          connectionState={connectionState}
          categoryName={categoryName}
          categoryAccent={categoryAccent}
          onTabChange={setCmsTab}
          onLogout={logoutAdmin}
          onNewProduct={openNewProduct}
          onEditProduct={openExistingProduct}
          onDeleteProduct={deleteProduct}
          onCategoryNameChange={setCategoryName}
          onCategoryAccentChange={setCategoryAccent}
          onCategorySubmit={handleCategorySubmit}
          onDeleteCategory={deleteCategory}
          onOrderStatusChange={updateOrderStatus}
        />
      );
    }

    return (
      <ShopPage
        categories={categories}
        filteredProducts={filteredProducts}
        selectedCategory={selectedCategory}
        search={search}
        cartLines={cartLines}
        cartTotal={cartTotal}
        cartQuantity={cartQuantity}
        onSearchChange={setSearch}
        onCategoryChange={setSelectedCategory}
        onAddToCart={addToCart}
        onCartQuantityChange={changeCartQuantity}
        onScrollToCatalog={scrollToCatalog}
      />
    );
  }

  return (
    <div className="app-shell">
      <AppHeader
        categories={categories}
        route={route}
        cartQuantity={cartQuantity}
        isCustomerLoggedIn={Boolean(auth.user)}
        onNavigate={navigate}
        onCategorySelect={selectCategory}
        onSearchClick={scrollToCatalog}
      />

      {notice && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Закрыть уведомление">
            <X size={16} />
          </button>
        </div>
      )}

      {renderRoute()}

      {productDraft && (
        <ProductEditor
          productDraft={productDraft}
          categories={categories}
          isSaving={isSaving}
          onChange={setProductDraft}
          onClose={() => setProductDraft(null)}
          onSubmit={handleProductSubmit}
        />
      )}
    </div>
  );
}
