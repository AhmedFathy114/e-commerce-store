export type SalesOrderStatus = "pending" | "confirmed" | "cancelled";

export type SalesOrderStatusFilter = "all" | SalesOrderStatus;

export type SalesOrderSortOption = "newest" | "total_desc" | "order_number";

export interface SalesOrderFilters {
  search: string;
  status: SalesOrderStatusFilter;
  from: string;
  to: string;
  sort: SalesOrderSortOption;
  page: number;
}

export interface SalesOrderItem {
  id: string;
  variant_id: string;
  quantity: number;
  unit_price: number;
  line_total: number | null;
  product_variants: {
    id: string;
    sku: string;
    color: string;
    size: string;
    products: {
      id: string;
      name: string;
    } | null;
  } | null;
}

export interface SalesOrder {
  id: string;
  order_number: string;
  customer_id: string | null;
  order_date: string;
  status: SalesOrderStatus;
  subtotal: number;
  discount: number;
  total_amount: number;
  notes: string | null;
  created_at: string;
  customers: {
    id: string;
    full_name: string;
    phone: string | null;
  } | null;
  profiles: {
    id: string;
    full_name: string | null;
  } | null;
  sales_order_items: SalesOrderItem[];
}

export interface OrderItemDraft {
  variant_id: string;
  quantity: string;
  unit_price: string;
}

export interface CreateSalesOrderPayload {
  customer_id: string | null;
  order_date: string;
  discount: number;
  notes?: string | null;
  items: {
    variant_id: string;
    quantity: number;
    unit_price: number;
  }[];
}
