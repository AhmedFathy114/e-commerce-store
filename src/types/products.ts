import type { Category } from "@/types/categories";

export interface ProductInventory {
  id: string;
  variant_id: string;
  quantity: number;
  low_stock_threshold: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  color: string;
  color_hex: string | null;
  size: string;
  cost_price: number;
  selling_price: number;
  is_active: boolean;
  inventory: ProductInventory | null;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  sku: string | null;
  slug: string;
  description: string | null;
  main_image_url: string | null;
  main_image_path: string | null;
  is_active: boolean;
  created_at: string;
  categories: Category | null;
  product_variants: ProductVariant[];
}

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export type ProductStatusFilter = "all" | StockStatus;

export type ProductSortOption = "name_asc" | "newest" | "price_asc";

export interface ProductFilters {
  search: string;
  category: string;
  status: ProductStatusFilter;
  sort: ProductSortOption;
  page: number;
}

export interface VariantDraft {
  id?: string;
  color: string;
  size: string;
  sku: string;
  costPrice: string;
  sellingPrice: string;
  isActive: boolean;
}

export interface VariantInput {
  id?: string;
  sku: string;
  color: string;
  color_hex: string;
  size: string;
  cost_price: number;
  selling_price: number;
  is_active: boolean;
}

export interface CreateProductPayload {
  name: string;
  sku: string;
  category_id: string | null;
  description: string;
  is_active: boolean;
  imageFile?: File | null;
  variants: VariantInput[];
}

export interface UpdateProductPayload extends CreateProductPayload {
  id: string;
  currentImagePath?: string | null;
  removeImage?: boolean;
  removedVariantIds: string[];
}
