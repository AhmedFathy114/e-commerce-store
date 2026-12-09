export interface CustomerOrderSummary {
  id: string;
  order_number: string;
  order_date: string;
  total_amount: number;
  status: string;
}

export interface Customer {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  is_active: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  sales_orders?: CustomerOrderSummary[];
}

export type CustomerSortOption = "name_asc" | "newest" | "orders_desc";

export interface CustomerFilters {
  search: string;
  sort: CustomerSortOption;
  page: number;
}

export interface CreateCustomerPayload {
  full_name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  notes?: string | null;
  is_active: boolean;
}

export interface UpdateCustomerPayload extends CreateCustomerPayload {
  id: string;
}
