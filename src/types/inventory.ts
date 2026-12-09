export type MovementType = "IN" | "OUT";

export interface InventoryRecord {
  id: string;
  variant_id: string;
  quantity: number;
  low_stock_threshold: number;
}

export interface InventoryItem {
  id: string;
  product_id: string;
  sku: string;
  color: string;
  color_hex: string | null;
  size: string;
  cost_price: number;
  selling_price: number;
  is_active: boolean;
  products: {
    id: string;
    name: string;
    sku: string | null;
    main_image_url: string | null;
    is_active: boolean;
  } | null;
  inventory: InventoryRecord | InventoryRecord[] | null;
}

export interface StockMovement {
  id: string;
  variant_id: string;
  movement_type: MovementType;
  quantity: number;
  reason: string;
  notes: string | null;
  created_at: string;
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
  profiles: {
    id: string;
    full_name: string | null;
  } | null;
}

export interface CreateStockMovementPayload {
  variant_id: string;
  movement_type: MovementType;
  quantity: number;
  reason: string;
  notes?: string | null;
}
