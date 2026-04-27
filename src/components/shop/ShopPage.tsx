import {
  ArrowRight,
  BadgeCheck,
  Heart,
  Leaf,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Star,
} from "lucide-react";
import { footerLinks, heroImage, parentAvatars } from "../../constants/brand";
import type { CartLine, Category, Product } from "../../types";
import { money } from "../../utils/formatters";
import { ProductCard } from "./ProductCard";

type ShopPageProps = {
  categories: Category[];
  filteredProducts: Product[];
  selectedCategory: string;
  search: string;
  cartLines: Array<CartLine & { product: Product }>;
  cartTotal: number;
  cartQuantity: number;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onAddToCart: (productId: string) => void;
  onCartQuantityChange: (productId: string, delta: number) => void;
  onScrollToCatalog: () => void;
};

export function ShopPage({
  categories,
  filteredProducts,
  selectedCategory,
  search,
  cartLines,
  cartTotal,
  cartQuantity,
  onSearchChange,
  onCategoryChange,
  onAddToCart,
  onCartQuantityChange,
  onScrollToCatalog,
}: ShopPageProps) {
  return (
    <>
      <main className="shop-page">
        <section className="hero-section">
          <div className="hero-inner">
            <div className="hero-copy">
              <div className="soft-badge">
                <BadgeCheck size={18} fill="currentColor" />
                <span>100% Organic Certified</span>
              </div>
              <h1>
                Little Luxuries for Your <em>Tiny Wonders</em>
              </h1>
              <p>
                Ethically sourced, organic, and designed with love. Give your baby the softest
                start in life with our curated collection.
              </p>
              <div className="hero-actions">
                <button className="primary-action" type="button" onClick={onScrollToCatalog}>
                  Shop Essentials
                  <ArrowRight size={18} />
                </button>
                <button
                  className="secondary-action"
                  type="button"
                  onClick={() =>
                    document
                      .querySelector(".trust-banner")
                      ?.scrollIntoView({ behavior: "smooth", block: "center" })
                  }
                >
                  Our Story
                </button>
              </div>
              <div className="social-proof">
                <div className="avatar-stack">
                  {parentAvatars.map((avatar) => (
                    <img src={avatar} alt="Customer avatar" key={avatar} />
                  ))}
                  <span>+2k</span>
                </div>
                <div>
                  <div className="star-row" aria-label="5 stars">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star size={16} fill="currentColor" key={index} />
                    ))}
                  </div>
                  <span className="caption">Loved by parents</span>
                </div>
              </div>
            </div>

            <div className="hero-art">
              <img src={heroImage} alt="Sleeping newborn in organic cotton" />
              <div className="floating-note note-organic">
                <span>
                  <Leaf size={22} />
                </span>
                <strong>100% Organic</strong>
                <small>GOTS Certified</small>
              </div>
              <div className="floating-note note-love">
                <span>
                  <Heart size={22} fill="currentColor" />
                </span>
                <strong>Handcrafted</strong>
                <small>With pure love</small>
              </div>
            </div>
          </div>
        </section>

        <section className="catalog-section" id="catalog">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Curated essentials</span>
              <h2>Shop the collection</h2>
            </div>
            <label className="search-field">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search gentle goods"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
              />
            </label>
          </div>

          <div className="collection-layout">
            <aside className="filter-panel" aria-label="Product filters">
              <button
                className={selectedCategory === "all" ? "filter-chip active" : "filter-chip"}
                type="button"
                onClick={() => onCategoryChange("all")}
              >
                All essentials
              </button>
              {categories.map((category) => (
                <button
                  className={selectedCategory === category.id ? "filter-chip active" : "filter-chip"}
                  type="button"
                  key={category.id}
                  onClick={() => onCategoryChange(category.id)}
                >
                  <span style={{ backgroundColor: category.accent }} />
                  {category.name}
                </button>
              ))}
            </aside>

            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  product={product}
                  categories={categories}
                  onAddToCart={onAddToCart}
                  key={product.id}
                />
              ))}
            </div>

            <aside className="cart-panel" aria-label="Cart">
              <div className="cart-title">
                <ShoppingCart size={20} />
                <h3>Your Basket</h3>
              </div>
              {cartLines.length === 0 ? (
                <div className="empty-cart">
                  <Sparkles size={28} />
                  <p>Add a soft essential to begin.</p>
                </div>
              ) : (
                <>
                  <div className="cart-lines">
                    {cartLines.map((line) => (
                      <div className="cart-line" key={line.productId}>
                        <img src={line.product.image_url} alt={line.product.name} />
                        <div>
                          <strong>{line.product.name}</strong>
                          <span>{money.format(line.product.price)}</span>
                        </div>
                        <div className="stepper">
                          <button
                            type="button"
                            onClick={() => onCartQuantityChange(line.productId, -1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={15} />
                          </button>
                          <span>{line.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onCartQuantityChange(line.productId, 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="cart-summary">
                    <span>{cartQuantity} items</span>
                    <strong>{money.format(cartTotal)}</strong>
                  </div>
                  <button className="primary-action full" type="button">
                    Checkout
                    <ArrowRight size={18} />
                  </button>
                </>
              )}
            </aside>
          </div>
        </section>

        <section className="trust-banner">
          <span>Organic cotton</span>
          <span>Ethically sourced</span>
          <span>Safe for baby</span>
          <span>Gift-ready packaging</span>
        </section>
      </main>

      <footer className="site-footer">
        <div>
          <strong>Tiny Wonders</strong>
          <p>© 2026 Tiny Wonders Boutique. Ethically Sourced & Organic.</p>
        </div>
        <nav aria-label="Footer navigation">
          {footerLinks.map((link) => (
            <a href="#catalog" key={link}>
              {link}
            </a>
          ))}
        </nav>
      </footer>
    </>
  );
}
