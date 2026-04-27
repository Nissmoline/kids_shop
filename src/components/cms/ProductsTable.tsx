import { Trash2 } from "lucide-react";
import { productStatusLabels } from "../../constants/statusLabels";
import type { Category, Product } from "../../types";
import { money } from "../../utils/formatters";

type ProductsTableProps = {
  categories: Category[];
  products: Product[];
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
};

export function ProductsTable({
  categories,
  products,
  onEditProduct,
  onDeleteProduct,
}: ProductsTableProps) {
  return (
    <div className="responsive-table">
      <table>
        <thead>
          <tr>
            <th>Товар</th>
            <th>Категория</th>
            <th>Цена</th>
            <th>Остаток</th>
            <th>Статус</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const category = categories.find((item) => item.id === product.category_id);
            return (
              <tr key={product.id}>
                <td>
                  <button className="product-cell" type="button" onClick={() => onEditProduct(product)}>
                    <img src={product.image_url} alt={product.name} />
                    <span>
                      <strong>{product.name || "Новый товар"}</strong>
                      <small>{product.sku}</small>
                    </span>
                  </button>
                </td>
                <td>{category?.name ?? "Без категории"}</td>
                <td>{money.format(product.price)}</td>
                <td>{product.stock}</td>
                <td>
                  <span className={`status ${product.status}`}>
                    {productStatusLabels[product.status]}
                  </span>
                </td>
                <td>
                  <button
                    className="icon-button danger"
                    type="button"
                    onClick={() => onDeleteProduct(product.id)}
                    aria-label="Удалить товар"
                  >
                    <Trash2 size={17} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
