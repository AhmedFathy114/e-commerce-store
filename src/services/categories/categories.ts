import { supabase } from "@/providers/supabaseProvider";
import type {
  Category,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from "@/types/categories";

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select(
      "id, name, slug, description, is_active, created_at, updated_at, products(id)",
    )
    .order("name");

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Category[];
}

export async function createCategory(payload: CreateCategoryPayload) {
  const { data, error } = await supabase
    .from("categories")
    .insert({
      name: payload.name.trim(),
      slug: payload.slug.trim().toLowerCase(),
      description: payload.description.trim() || null,
      is_active: payload.is_active,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateCategory(payload: UpdateCategoryPayload) {
  const { error } = await supabase
    .from("categories")
    .update({
      name: payload.name.trim(),
      slug: payload.slug.trim().toLowerCase(),
      description: payload.description.trim() || null,
      is_active: payload.is_active,
    })
    .eq("id", payload.id);

  if (error) throw new Error(error.message);
}

export async function deactivateCategory(id: string) {
  const { error } = await supabase
    .from("categories")
    .update({ is_active: false })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function deleteCategory(id: string) {
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
