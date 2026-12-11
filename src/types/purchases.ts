export type PurchaseStatus = "draft" | "received" | "cancelled";

export type PurchaseStatusFilter = "all" | PurchaseStatus;

export type PurchaseSortOption = "newest" | "total_desc" | "purchase_number";

export interface PurchaseFilters {
  search: string;
  status: PurchaseStatusFilter;
  from: string;
  to: string;
  sort: PurchaseSortOption;
  page: number;
}

export interface PurchaseItem {
  id: string;
  variant_id: string;
  quantity: number;
  unit_cost: number;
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

export interface Purchase {
  id: string;
  purchase_number: string;
  supplier_id: string;
  purchase_date: string;
  status: PurchaseStatus;
  subtotal: number;
  discount: number;
  shipping_cost: number;
  total_amount: number;
  notes: string | null;
  created_at: string;
  suppliers: {
    id: string;
    name: string;
    company_name: string | null;
  } | null;
  profiles: {
    id: string;
    full_name: string | null;
  } | null;
  purchase_items: PurchaseItem[];
}

export interface PurchaseItemDraft {
  variant_id: string;
  quantity: string;
  unit_cost: string;
}

export interface CreatePurchasePayload {
  supplier_id: string;
  purchase_date: string;
  discount: number;
  shipping_cost: number;
  notes?: string | null;
  items: {
    variant_id: string;
    quantity: number;
    unit_cost: number;
  }[];
}
