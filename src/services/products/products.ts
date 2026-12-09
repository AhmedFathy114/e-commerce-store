import { supabase } from "@/providers/supabaseProvider";
import type {
  CreateProductPayload,
  Product,
  UpdateProductPayload,
} from "@/types/products";

const BUCKET = "product-images";

async function uploadProductImage(file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `products/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file);
  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id,
      category_id,
      name,
      sku,
      slug,
      description,
      main_image_url,
      main_image_path,
      is_active,
      created_at,
      categories ( id, name, slug ),
      product_variants (
        id,
        product_id,
        sku,
        color,
        color_hex,
        size,
        cost_price,
        selling_price,
        is_active,
        inventory ( id, variant_id, quantity, low_stock_threshold )
      )
    `,
    )
    .order("created_at", { ascending: false })
    .order("created_at", {
      referencedTable: "product_variants",
      ascending: true,
    });

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Product[];
}

export async function createProduct(payload: CreateProductPayload) {
  let main_image_url: string | null = null;
  let main_image_path: string | null = null;

  if (payload.imageFile) {
    const uploaded = await uploadProductImage(payload.imageFile);
    main_image_url = uploaded.url;
    main_image_path = uploaded.path;
  }

  const slug =
    payload.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-") || "product";

  const { data: product, error: productError } = await supabase
    .from("products")
    .insert({
      name: payload.name.trim(),
      sku: payload.sku.trim(),
      slug: `${slug}-${Date.now().toString(36).slice(-4)}`,
      category_id: payload.category_id,
      description: payload.description.trim() || null,
      main_image_url,
      main_image_path,
      is_active: payload.is_active,
    })
    .select("id")
    .single();

  if (productError) {
    if (main_image_path) {
      await supabase.storage.from(BUCKET).remove([main_image_path]);
    }
    throw new Error(productError.message);
  }

  const variantsData = payload.variants.map((variant) => ({
    product_id: product.id,
    sku: variant.sku.trim(),
    color: variant.color.trim(),
    color_hex: variant.color_hex || null,
    size: variant.size.trim(),
    cost_price: variant.cost_price,
    selling_price: variant.selling_price,
    is_active: payload.is_active && variant.is_active,
  }));

  const { error: variantError } = await supabase
    .from("product_variants")
    .insert(variantsData);

  if (variantError) {
    await supabase.from("products").delete().eq("id", product.id);
    if (main_image_path) {
      await supabase.storage.from(BUCKET).remove([main_image_path]);
    }
    throw new Error(variantError.message);
  }

  return product;
}

export async function updateProduct(payload: UpdateProductPayload) {
  let uploadedImage: { url: string; path: string } | null = null;

  if (payload.imageFile) {
    uploadedImage = await uploadProductImage(payload.imageFile);
  }

  const imageFields = uploadedImage
    ? {
        main_image_url: uploadedImage.url,
        main_image_path: uploadedImage.path,
      }
    : payload.removeImage
      ? {
          main_image_url: null,
          main_image_path: null,
        }
      : {};

  const { data: updatedRows, error: productError } = await supabase
    .from("products")
    .update({
      name: payload.name.trim(),
      sku: payload.sku.trim(),
      category_id: payload.category_id,
      description: payload.description.trim() || null,
      is_active: payload.is_active,
      ...imageFields,
    })
    .eq("id", payload.id)
    .select("id");

  if (productError || !updatedRows || updatedRows.length === 0) {
    if (uploadedImage) {
      await supabase.storage.from(BUCKET).remove([uploadedImage.path]);
    }
    throw new Error(
      productError?.message ||
        "Product could not be updated. Check UPDATE RLS policy on products.",
    );
  }

  if (payload.removedVariantIds.length > 0) {
    const { error: removeError } = await supabase
      .from("product_variants")
      .delete()
      .in("id", payload.removedVariantIds);

    if (removeError) {
      if (removeError.code === "23503") {
        throw new Error(
          "A removed variant has stock movements, purchases, or sales history and cannot be deleted. Set it to Inactive instead.",
        );
      }
      throw new Error(removeError.message);
    }
  }

  const existingVariants = payload.variants.filter((v) => v.id);
  for (const variant of existingVariants) {
    const { data: updatedVariants, error: updateVariantError } = await supabase
      .from("product_variants")
      .update({
        sku: variant.sku.trim(),
        color: variant.color.trim(),
        color_hex: variant.color_hex || null,
        size: variant.size.trim(),
        cost_price: variant.cost_price,
        selling_price: variant.selling_price,
        is_active: payload.is_active && variant.is_active,
      })
      .eq("id", variant.id!)
      .select("id");

    if (
      updateVariantError ||
      !updatedVariants ||
      updatedVariants.length === 0
    ) {
      throw new Error(
        updateVariantError?.message ||
          "Variant could not be updated. Check UPDATE RLS policy on product_variants.",
      );
    }
  }

  const newVariants = payload.variants.filter((v) => !v.id);
  if (newVariants.length > 0) {
    const { error: insertVariantError } = await supabase
      .from("product_variants")
      .insert(
        newVariants.map((variant) => ({
          product_id: payload.id,
          sku: variant.sku.trim(),
          color: variant.color.trim(),
          color_hex: variant.color_hex || null,
          size: variant.size.trim(),
          cost_price: variant.cost_price,
          selling_price: variant.selling_price,
          is_active: payload.is_active && variant.is_active,
        })),
      );

    if (insertVariantError) throw new Error(insertVariantError.message);
  }

  if ((uploadedImage || payload.removeImage) && payload.currentImagePath) {
    await supabase.storage.from(BUCKET).remove([payload.currentImagePath]);
  }
}

export async function deactivateProduct(id: string) {
  const { data, error } = await supabase
    .from("products")
    .update({ is_active: false })
    .eq("id", id)
    .select("id");

  if (error || !data || data.length === 0) {
    throw new Error(error?.message || "Failed to deactivate product.");
  }

  const { error: variantsError } = await supabase
    .from("product_variants")
    .update({ is_active: false })
    .eq("product_id", id);

  if (variantsError) {
    throw new Error(variantsError.message);
  }
}

export async function deleteProduct(id: string, imagePath?: string | null) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    if (error.code === "23503") {
      throw new Error(
        "This product has stock movements, purchases, or sales history and cannot be deleted. Set it to Inactive instead.",
      );
    }
    throw new Error(error.message);
  }

  if (imagePath) {
    await supabase.storage.from(BUCKET).remove([imagePath]);
  }
}
