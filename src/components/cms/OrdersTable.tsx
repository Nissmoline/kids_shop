import { orderStatusLabels } from "../../constants/statusLabels";
import type { Order, OrderStatus } from "../../types";
import { dateTime, money } from "../../utils/formatters";

type OrdersTableProps = {
  orders: Order[];
  onStatusChange: (orderId: string, status: OrderStatus) => void;
};

export function OrdersTable({ orders, onStatusChange }: OrdersTableProps) {
  return (
    <div className="responsive-table">
      <table>
        <thead>
          <tr>
            <th>Заказ</th>
            <th>Клиент</th>
            <th>Сумма</th>
            <th>Товары</th>
            <th>Дата</th>
            <th>Статус</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>
                <strong>#{order.id.slice(-4).toUpperCase()}</strong>
              </td>
              <td>
                <span className="customer-cell">
                  <strong>{order.customer_name}</strong>
                  <small>{order.customer_email}</small>
                </span>
              </td>
              <td>{money.format(order.total)}</td>
              <td>{order.items_count}</td>
              <td>{dateTime.format(new Date(order.created_at))}</td>
              <td>
                <select
                  className="status-select"
                  value={order.status}
                  onChange={(event) => onStatusChange(order.id, event.target.value as OrderStatus)}
                >
                  {Object.entries(orderStatusLabels).map(([value, label]) => (
                    <option value={value} key={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
