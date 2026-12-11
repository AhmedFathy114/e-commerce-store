import { supabase } from "@/providers/supabaseProvider";
import type { CreatePurchasePayload, Purchase } from "@/types/purchases";

export async function getPurchases(): Promise<Purchase[]> {
  const { data, error } = await supabase
    .from("purchases")
    .select(
      `
      id,
      purchase_number,
      supplier_id,
      purchase_date,
      status,
      subtotal,
      discount,
      shipping_cost,
      total_amount,
      notes,
      created_at,
      suppliers ( id, name, company_name ),
      profiles ( id, full_name ),
      purchase_items (
        id,
        variant_id,
        quantity,
        unit_cost,
        line_total,
        product_variants (
          id,
          sku,
          color,
          size,
          products ( id, name )
        )
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Purchase[];
}

export async function createPurchase(payload: CreatePurchasePayload) {
  const purchaseNumber = `PO-${Date.now().toString().slice(-6)}`;

  const { data: purchase, error: purchaseError } = await supabase
    .from("purchases")
    .insert({
      purchase_number: purchaseNumber,
      supplier_id: payload.supplier_id,
      purchase_date: payload.purchase_date,
      status: "draft",
      discount: 0,
      shipping_cost: 0,
      notes: payload.notes?.trim() || null,
    })
    .select("id")
    .single();

  if (purchaseError) throw new Error(purchaseError.message);

  const itemsToInsert = payload.items.map((item) => ({
    purchase_id: purchase.id,
    variant_id: item.variant_id,
    quantity: item.quantity,
    unit_cost: item.unit_cost,
  }));

  const { error: itemsError } = await supabase
    .from("purchase_items")
    .insert(itemsToInsert);

  if (itemsError) {
    await supabase.from("purchases").delete().eq("id", purchase.id);
    throw new Error(itemsError.message);
  }

  if (payload.discount > 0 || payload.shipping_cost > 0) {
    const { error: updateError } = await supabase
      .from("purchases")
      .update({
        discount: payload.discount,
        shipping_cost: payload.shipping_cost,
      })
      .eq("id", purchase.id);

    if (updateError) {
      await supabase.from("purchases").delete().eq("id", purchase.id);
      throw new Error(updateError.message);
    }
  }
}

export async function receivePurchase(purchaseId: string) {
  const { data, error } = await supabase
    .from("purchases")
    .update({ status: "received" })
    .eq("id", purchaseId)
    .eq("status", "draft")
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error("Only draft purchases can be marked as received.");
  }
}

export async function cancelPurchase(purchaseId: string) {
  const { data, error } = await supabase
    .from("purchases")
    .update({ status: "cancelled" })
    .eq("id", purchaseId)
    .eq("status", "draft")
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error("Only draft purchases can be cancelled.");
  }
}
