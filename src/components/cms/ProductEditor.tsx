import type { FormEvent } from "react";
import { CheckCircle2, X } from "lucide-react";
import { productStatusLabels } from "../../constants/statusLabels";
import type { Category, Product, ProductStatus } from "../../types";
import { slugify } from "../../utils/products";

type ProductEditorProps = {
  productDraft: Product;
  categories: Category[];
  isSaving: boolean;
  onChange: (product: Product | null) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function ProductEditor({
  productDraft,
  categories,
  isSaving,
  onChange,
  onClose,
  onSubmit,
}: ProductEditorProps) {
  return (
    <div className="editor-backdrop" role="presentation">
      <aside className="product-editor" aria-label="Редактор товара">
        <form className="editor-form" onSubmit={onSubmit}>
          <div className="editor-head">
            <div>
              <span className="section-kicker">Product</span>
              <h2>{productDraft.name || "Новый товар"}</h2>
            </div>
            <button className="icon-button" type="button" onClick={onClose} aria-label="Закрыть редактор">
              <X size={18} />
            </button>
          </div>

          <label>
            Название
            <input
              type="text"
              value={productDraft.name}
              onChange={(event) =>
                onChange({ ...productDraft, name: event.target.value, slug: slugify(event.target.value) })
              }
              required
            />
          </label>

          <label>
            Описание
            <textarea
              value={productDraft.description}
              onChange={(event) => onChange({ ...productDraft, description: event.target.value })}
              rows={4}
            />
          </label>

          <div className="form-grid">
            <label>
              Категория
              <select
                value={productDraft.category_id ?? ""}
                onChange={(event) =>
                  onChange({ ...productDraft, category_id: event.target.value || null })
                }
              >
                <option value="">Без категории</option>
                {categories.map((category) => (
                  <option value={category.id} key={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Статус
              <select
                value={productDraft.status}
                onChange={(event) =>
                  onChange({ ...productDraft, status: event.target.value as ProductStatus })
                }
              >
                {Object.entries(productStatusLabels).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-grid">
            <label>
              Цена
              <input
                type="number"
                min="0"
                step="1"
                value={productDraft.price}
                onChange={(event) => onChange({ ...productDraft, price: Number(event.target.value) })}
              />
            </label>
            <label>
              Старая цена
              <input
                type="number"
                min="0"
                step="1"
                value={productDraft.compare_at_price ?? ""}
                onChange={(event) =>
                  onChange({
                    ...productDraft,
                    compare_at_price: event.target.value ? Number(event.target.value) : null,
                  })
                }
              />
            </label>
          </div>

          <div className="form-grid">
            <label>
              SKU
              <input
                type="text"
                value={productDraft.sku}
                onChange={(event) => onChange({ ...productDraft, sku: event.target.value })}
              />
            </label>
            <label>
              Остаток
              <input
                type="number"
                min="0"
                step="1"
                value={productDraft.stock}
                onChange={(event) => onChange({ ...productDraft, stock: Number(event.target.value) })}
              />
            </label>
          </div>

          <div className="form-grid">
            <label>
              Возраст
              <input
                type="text"
                value={productDraft.age_range}
                onChange={(event) => onChange({ ...productDraft, age_range: event.target.value })}
              />
            </label>
            <label>
              Цвет
              <input
                type="text"
                value={productDraft.color}
                onChange={(event) => onChange({ ...productDraft, color: event.target.value })}
              />
            </label>
          </div>

          <label>
            Изображение
            <input
              type="url"
              value={productDraft.image_url}
              onChange={(event) => onChange({ ...productDraft, image_url: event.target.value })}
            />
          </label>

          <button className="primary-action full" type="submit" disabled={isSaving}>
            {isSaving ? "Сохранение" : "Сохранить"}
            <CheckCircle2 size={18} />
          </button>
        </form>
      </aside>
    </div>
  );
}
