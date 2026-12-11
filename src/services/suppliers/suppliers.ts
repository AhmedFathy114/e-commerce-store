import { supabase } from "@/providers/supabaseProvider";
import type {
  CreateSupplierPayload,
  Supplier,
  UpdateSupplierPayload,
} from "@/types/suppliers";

export async function getSuppliers(): Promise<Supplier[]> {
  const { data, error } = await supabase
    .from("suppliers")
    .select(
      `
      id,
      name,
      company_name,
      phone,
      email,
      address,
      notes,
      is_active,
      created_at,
      updated_at,
      purchases ( id, purchase_number, purchase_date, total_amount, status )
    `,
    )
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Supplier[];
}

export async function createSupplier(payload: CreateSupplierPayload) {
  const { error } = await supabase.from("suppliers").insert({
    name: payload.name.trim(),
    company_name: payload.company_name?.trim() || null,
    phone: payload.phone?.trim() || null,
    email: payload.email?.trim() || null,
    address: payload.address?.trim() || null,
    notes: payload.notes?.trim() || null,
    is_active: payload.is_active,
  });

  if (error) throw new Error(error.message);
}

export async function updateSupplier(payload: UpdateSupplierPayload) {
  const { data, error } = await supabase
    .from("suppliers")
    .update({
      name: payload.name.trim(),
      company_name: payload.company_name?.trim() || null,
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
    throw new Error("Supplier could not be updated.");
  }
}

export async function deactivateSupplier(id: string) {
  const { data, error } = await supabase
    .from("suppliers")
    .update({ is_active: false })
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error("Supplier could not be deactivated.");
  }
}

export async function deleteSupplier(id: string) {
  const { data, error } = await supabase
    .from("suppliers")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error("Supplier could not be deleted.");
  }
}
