import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Plus } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { useCategories } from "@/features/categories/query/useCategories";
import ProductBasicFields from "@/features/products/form/ProductBasicFields";
import ProductVariantCard from "@/features/products/form/ProductVariantCard";
import { useCreateProduct } from "@/features/products/query/useCreateProduct";
import { useUpdateProduct } from "@/features/products/query/useUpdateProduct";
import type { Product, VariantDraft } from "@/types/products";

interface ProductFormProps {
  product?: Product | null;
  onSuccess: () => void;
}

const COLOR_HEX: Record<string, string> = {
  Red: "#EF4444",
  Green: "#22C55E",
  Blue: "#3B82F6",
  Black: "#111827",
};

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

function createEmptyVariant(isActive: boolean): VariantDraft {
  return {
    color: "Red",
    size: "XS",
    sku: "",
    costPrice: "0",
    sellingPrice: "",
    isActive,
  };
}

function ProductForm({ product, onSuccess }: ProductFormProps) {
  const isEditing = Boolean(product);
  const { data: categories = [] } = useCategories();
  const { mutateAsync: addProduct, isPending: isCreating } = useCreateProduct();
  const { mutateAsync: editProduct, isPending: isUpdating } = useUpdateProduct();

  const [name, setName] = useState(product?.name ?? "");
  const [productSku, setProductSku] = useState(product?.sku ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [description, setDescription] = useState(product?.description ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    product?.main_image_url ?? null,
  );
  const [variants, setVariants] = useState<VariantDraft[]>(() => {
    if (product && product.product_variants.length > 0) {
      return product.product_variants.map((v) => ({
        id: v.id,
        color: v.color,
        size: v.size,
        sku: v.sku,
        costPrice: String(v.cost_price),
        sellingPrice: String(v.selling_price),
        isActive: v.is_active,
      }));
    }
    return [createEmptyVariant(true)];
  });
  const [removedVariantIds, setRemovedVariantIds] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isPending = isCreating || isUpdating;
  const availableCategories = categories.filter(
    (cat) => cat.is_active || cat.id === product?.category_id,
  );
  const selectedCategoryId = categoryId || (availableCategories[0]?.id ?? "");

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrorMessage("Only JPG, PNG, and WebP images are allowed.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setErrorMessage("Image size must be 5 MB or less.");
      return;
    }
    setErrorMessage("");
    setImageFile(file);
    setRemoveImage(false);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleRemoveImage() {
    setImageFile(null);
    setPreviewUrl(null);
    setRemoveImage(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleProductStatusChange(value: string | null) {
    const nextActive = value !== "inactive";
    setIsActive(nextActive);
    setVariants((prev) => prev.map((v) => ({ ...v, isActive: nextActive })));
  }

  function updateVariant(index: number, patch: Partial<VariantDraft>) {
    setVariants((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    );
  }

  function removeVariant(index: number) {
    const target = variants[index];
    if (target?.id) setRemovedVariantIds((prev) => [...prev, target.id!]);
    setVariants((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");

    if (!name.trim() || !productSku.trim()) {
      setErrorMessage("Product name and Product SKU are required.");
      return;
    }

    const comboSet = new Set<string>();
    const skuSet = new Set<string>();
    const parsedVariants = [];

    for (let i = 0; i < variants.length; i += 1) {
      const v = variants[i];
      const cost = Number(v.costPrice);
      const selling = Number(v.sellingPrice);

      if (!v.sku.trim() || !v.color.trim() || !v.size.trim()) {
        setErrorMessage(`Variant ${i + 1}: Color, Size, and SKU are required.`);
        return;
      }
      if (Number.isNaN(cost) || cost < 0 || Number.isNaN(selling) || selling <= 0) {
        setErrorMessage(`Variant ${i + 1}: Enter valid cost and selling prices.`);
        return;
      }

      const comboKey = `${v.color.toLowerCase()}-${v.size.toLowerCase()}`;
      if (comboSet.has(comboKey)) {
        setErrorMessage(`Duplicate color and size (${v.color} / ${v.size}).`);
        return;
      }
      comboSet.add(comboKey);

      const skuKey = v.sku.trim().toLowerCase();
      if (skuSet.has(skuKey)) {
        setErrorMessage(`Duplicate variant SKU (${v.sku}).`);
        return;
      }
      skuSet.add(skuKey);

      parsedVariants.push({
        id: v.id,
        sku: v.sku,
        color: v.color,
        color_hex: COLOR_HEX[v.color] ?? "#111827",
        size: v.size,
        cost_price: cost,
        selling_price: selling,
        is_active: v.isActive,
      });
    }

    try {
      if (isEditing && product) {
        await editProduct({
          id: product.id,
          is_active: isActive,
          currentImagePath: product.main_image_path,
          removeImage,
          name,
          sku: productSku,
          category_id: selectedCategoryId || null,
          description,
          imageFile,
          variants: parsedVariants,
          removedVariantIds,
        });
      } else {
        await addProduct({
          name,
          sku: productSku,
          category_id: selectedCategoryId || null,
          description,
          is_active: isActive,
          imageFile,
          variants: parsedVariants,
        });
      }
      onSuccess();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMessage && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      <ProductBasicFields
        name={name}
        onNameChange={setName}
        productSku={productSku}
        onSkuChange={setProductSku}
        selectedCategoryId={selectedCategoryId}
        onCategoryChange={setCategoryId}
        categories={availableCategories}
        isActive={isActive}
        onStatusChange={handleProductStatusChange}
        previewUrl={previewUrl}
        fileInputRef={fileInputRef}
        onFileChange={handleFileChange}
        onRemoveImage={handleRemoveImage}
        description={description}
        onDescriptionChange={setDescription}
      />

      <div className="space-y-4 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Product variants
            </h3>
            <p className="text-xs text-slate-500">
              Stock is tracked separately for each variant.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setVariants((prev) => [...prev, createEmptyVariant(isActive)])
            }
            className="h-9 gap-1.5 border-slate-200 bg-white px-3 text-slate-700 hover:bg-slate-50"
          >
            <Plus className="size-4" />
            <span>Add variant</span>
          </Button>
        </div>

        <div className="space-y-3">
          {variants.map((variant, index) => (
            <ProductVariantCard
              key={variant.id ?? index}
              variant={variant}
              index={index}
              productActive={isActive}
              canRemove={variants.length > 1}
              onChange={(patch) => updateVariant(index, patch)}
              onRemove={() => removeVariant(index)}
            />
          ))}
        </div>
      </div>

      <Modal.Footer>
        <Modal.Close render={<Button type="button" variant="outline" />}>
          Cancel
        </Modal.Close>
        <Button
          type="submit"
          disabled={isPending}
          className="bg-indigo-600 text-white hover:bg-indigo-700"
        >
          {isPending
            ? "Saving..."
            : isEditing
              ? "Save changes"
              : "Create product"}
        </Button>
      </Modal.Footer>
    </form>
  );
}

export default ProductForm;
