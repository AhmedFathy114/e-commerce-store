import { supabase } from "@/providers/supabaseProvider";
import type {
  CreateStockMovementPayload,
  InventoryItem,
  StockMovement,
} from "@/types/inventory";

export async function getInventory(): Promise<InventoryItem[]> {
  const { data, error } = await supabase
    .from("product_variants")
    .select(
      `
      id,
      product_id,
      sku,
      color,
      color_hex,
      size,
      cost_price,
      selling_price,
      is_active,
      updated_at,
      products (
        id,
        name,
        sku,
        main_image_url,
        is_active
      ),
      inventory (
        id,
        variant_id,
        quantity,
        low_stock_threshold,
        updated_at
      )
    `,
    )
    .order("sku", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as InventoryItem[];
}

export async function getStockMovements(): Promise<StockMovement[]> {
  const { data, error } = await supabase
    .from("stock_movements")
    .select(
      `
      id,
      variant_id,
      movement_type,
      quantity,
      reason,
      notes,
      created_at,
      product_variants (
        id,
        sku,
        color,
        size,
        products (
          id,
          name
        )
      ),
      profiles (
        id,
        full_name
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as StockMovement[];
}

export async function createStockMovement(payload: CreateStockMovementPayload) {
  const { error } = await supabase.from("stock_movements").insert({
    variant_id: payload.variant_id,
    movement_type: payload.movement_type,
    quantity: payload.quantity,
    reason: payload.reason.trim(),
    notes: payload.notes?.trim() || null,
  });

  if (error) throw new Error(error.message);
}
