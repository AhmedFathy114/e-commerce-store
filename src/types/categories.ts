export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  products?: { id: string }[];
}

export type CategorySortOption = "name_asc" | "newest" | "products_desc";

export interface CategoryFilters {
  search: string;
  sort: CategorySortOption;
  page: number;
}

export interface CreateCategoryPayload {
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
}

export interface UpdateCategoryPayload extends CreateCategoryPayload {
  id: string;
}
