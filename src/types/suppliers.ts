export interface SupplierPurchaseSummary {
  id: string;
  purchase_number: string;
  purchase_date: string;
  total_amount: number;
  status: string;
}

export interface Supplier {
  id: string;
  name: string;
  company_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  is_active: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  purchases?: SupplierPurchaseSummary[];
}

export type SupplierSortOption = "name_asc" | "newest" | "purchases_desc";

export interface SupplierFilters {
  search: string;
  sort: SupplierSortOption;
  page: number;
}

export interface CreateSupplierPayload {
  name: string;
  company_name?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  notes?: string | null;
  is_active: boolean;
}

export interface UpdateSupplierPayload extends CreateSupplierPayload {
  id: string;
}
