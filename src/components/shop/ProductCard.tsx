import { ShoppingBag } from "lucide-react";
import type { Category, Product } from "../../types";
import { money } from "../../utils/formatters";

type ProductCardProps = {
  product: Product;
  categories: Category[];
  onAddToCart: (productId: string) => void;
};

export function ProductCard({ product, categories, onAddToCart }: ProductCardProps) {
  const category = categories.find((item) => item.id === product.category_id);

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image_url} alt={product.name} />
        <span className="product-badge">Organic</span>
      </div>
      <div className="product-body">
        <div className="product-meta">
          <span>{category?.name ?? "Essential"}</span>
          <span>{product.age_range}</span>
        </div>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="price-row">
          <strong>{money.format(product.price)}</strong>
          {product.compare_at_price && <span>{money.format(product.compare_at_price)}</span>}
        </div>
        <button
          className="primary-action full"
          type="button"
          onClick={() => onAddToCart(product.id)}
          disabled={product.stock === 0}
        >
          {product.stock === 0 ? "Out of stock" : "Add to basket"}
          <ShoppingBag size={18} />
        </button>
      </div>
    </article>
  );
}
