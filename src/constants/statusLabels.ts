import type { OrderStatus, ProductStatus } from "../types";

export const productStatusLabels: Record<ProductStatus, string> = {
  draft: "Черновик",
  published: "Опубликован",
  archived: "Архив",
};

export const orderStatusLabels: Record<OrderStatus, string> = {
  new: "Новый",
  paid: "Оплачен",
  packed: "Собран",
  shipped: "Отправлен",
  cancelled: "Отменен",
};
