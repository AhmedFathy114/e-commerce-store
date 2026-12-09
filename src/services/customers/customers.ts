import { supabase } from "@/providers/supabaseProvider";
import type {
  CreateCustomerPayload,
  Customer,
  UpdateCustomerPayload,
} from "@/types/customers";

export async function getCustomers(): Promise<Customer[]> {
  const { data, error } = await supabase
    .from("customers")
    .select(
      `
      id,
      full_name,
      phone,
      email,
      address,
      notes,
      is_active,
      created_at,
      updated_at,
      sales_orders ( id, order_number, order_date, total_amount, status )
    `,
    )
    .order("full_name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Customer[];
}

export async function createCustomer(payload: CreateCustomerPayload) {
  const { error } = await supabase.from("customers").insert({
    full_name: payload.full_name.trim(),
    phone: payload.phone?.trim() || null,
    email: payload.email?.trim() || null,
    address: payload.address?.trim() || null,
    notes: payload.notes?.trim() || null,
    is_active: payload.is_active,
  });

  if (error) throw new Error(error.message);
}

export async function updateCustomer(payload: UpdateCustomerPayload) {
  const { data, error } = await supabase
    .from("customers")
    .update({
      full_name: payload.full_name.trim(),
      phone: payload.phone?.trim() || null,
      email: payload.email?.trim() || null,
      address: payload.address?.trim() || null,
      notes: payload.notes?.trim() || null,
      is_active: payload.is_active,
    })
    .eq("id", payload.id)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error("Customer could not be updated.");
  }
}

export async function deactivateCustomer(id: string) {
  const { data, error } = await supabase
    .from("customers")
    .update({ is_active: false })
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error("Customer could not be deactivated.");
  }
}

export async function deleteCustomer(id: string) {
  const { data, error } = await supabase
    .from("customers")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error("Customer could not be deleted.");
  }
}
