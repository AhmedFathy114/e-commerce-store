import { supabase } from "@/providers/supabaseProvider";
import type { Customer } from "@/types/customers";

export async function getCustomers(): Promise<Customer[]> {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .order("full_name", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Customer[];
}
