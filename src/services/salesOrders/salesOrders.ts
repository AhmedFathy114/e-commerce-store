import { supabase } from "@/providers/supabaseProvider";
import type {
  CreateSalesOrderPayload,
  SalesOrder,
} from "@/types/salesOrders";

export async function getSalesOrders(): Promise<SalesOrder[]> {
  const { data, error } = await supabase
    .from("sales_orders")
    .select(
      `
      id,
      order_number,
      customer_id,
      order_date,
      status,
      subtotal,
      discount,
      total_amount,
      notes,
      created_at,
      customers ( id, full_name, phone ),
      profiles ( id, full_name ),
      sales_order_items (
        id,
        variant_id,
        quantity,
        unit_price,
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
  return (data ?? []) as unknown as SalesOrder[];
}

export async function createSalesOrder(payload: CreateSalesOrderPayload) {
  const orderNumber = `SO-${Date.now().toString().slice(-6)}`;

  const { data: order, error: orderError } = await supabase
    .from("sales_orders")
    .insert({
      order_number: orderNumber,
      customer_id: payload.customer_id,
      order_date: payload.order_date,
      status: "pending",
      discount: payload.discount,
      notes: payload.notes?.trim() || null,
    })
    .select("id")
    .single();

  if (orderError) throw new Error(orderError.message);

  const itemsToInsert = payload.items.map((item) => ({
    sales_order_id: order.id,
    variant_id: item.variant_id,
    quantity: item.quantity,
    unit_price: item.unit_price,
  }));

  const { error: itemsError } = await supabase
    .from("sales_order_items")
    .insert(itemsToInsert);

  if (itemsError) {
    await supabase.from("sales_orders").delete().eq("id", order.id);
    throw new Error(itemsError.message);
  }

  const { error: totalsError } = await supabase.rpc(
    "calculate_sales_order_totals",
    { p_sales_order_id: order.id },
  );

  if (totalsError) throw new Error(totalsError.message);
}

export async function confirmSalesOrder(orderId: string) {
  const { error } = await supabase.rpc("confirm_sales_order", {
    p_sales_order_id: orderId,
  });

  if (error) throw new Error(error.message);
}

export async function cancelSalesOrder(orderId: string) {
  const { data, error } = await supabase
    .from("sales_orders")
    .update({ status: "cancelled" })
    .eq("id", orderId)
    .eq("status", "pending")
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error("Only pending orders can be cancelled.");
  }
}
