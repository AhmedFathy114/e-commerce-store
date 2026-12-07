import { supabase } from "@/providers/supabaseProvider";
import type { Category } from "@/types/categories";

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name");

  if (error) throw new Error(error.message);
  return data ?? [];
}
