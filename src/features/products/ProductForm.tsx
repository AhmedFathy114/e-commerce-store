import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCategories } from "@/features/categories/query/useCategories";
import { useCreateProduct } from "@/features/products/query/useCreateProduct";
import { useUpdateProduct } from "@/features/products/query/useUpdateProduct";
import type { Product } from "@/types/products";

interface ProductFormProps {
  product?: Product | null;
  onSuccess: () => void;
}

interface VariantDraft {
  id?: string;
  color: string;
  size: string;
  sku: string;
  costPrice: string;
  sellingPrice: string;
  isActive: boolean;
}

const COLOR_OPTIONS = [
  { label: "Red", hex: "#EF4444" },
  { label: "Green", hex: "#22C55E" },
  { label: "Blue", hex: "#3B82F6" },
  { label: "Black", hex: "#111827" },
];

const SIZE_OPTIONS = ["XS", "SM", "M", "LG", "XL", "2XL", "3XL"];

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

function createEmptyVariant(): VariantDraft {
  return {
    color: COLOR_OPTIONS[0].label,
    size: SIZE_OPTIONS[0],
    sku: "",
    costPrice: "0",
    sellingPrice: "",
    isActive: true,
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
    return [createEmptyVariant()];
  });
  const [removedVariantIds, setRemovedVariantIds] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isPending = isCreating || isUpdating;
  const availableCategories = categories.filter(
    (cat) => cat.is_active || cat.id === product?.category_id,
  );
  const selectedCategoryId = categoryId || (availableCategories[0]?.id ?? "");

  const categoryLabels: Record<string, string> = Object.fromEntries(
    availableCategories.map((cat) => [cat.id, cat.name]),
  );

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
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function updateVariant(index: number, patch: Partial<VariantDraft>) {
    setVariants((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    );
  }

  function addVariant() {
    setVariants((prev) => [...prev, createEmptyVariant()]);
  }

  function removeVariant(index: number) {
    const target = variants[index];
    if (target?.id) {
      setRemovedVariantIds((prev) => [...prev, target.id!]);
    }
    setVariants((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");

    if (!name.trim() || !productSku.trim()) {
      setErrorMessage("Product name and Product SKU are required.");
      return;
    }

    if (variants.length === 0) {
      setErrorMessage("Please add at least one variant.");
      return;
    }

    const comboSet = new Set<string>();
    const skuSet = new Set<string>();

    const parsedVariants = [];
    for (let i = 0; i < variants.length; i += 1) {
      const v = variants[i];
      if (!v.sku.trim() || !v.color.trim() || !v.size.trim()) {
        setErrorMessage(
          `Variant ${i + 1}: Color, Size, and Variant SKU are required.`,
        );
        return;
      }

      const cost = Number(v.costPrice);
      const selling = Number(v.sellingPrice);
      if (Number.isNaN(cost) || cost < 0 || Number.isNaN(selling) || selling <= 0) {
        setErrorMessage(
          `Variant ${i + 1}: Please enter valid cost and selling prices.`,
        );
        return;
      }

      const comboKey = `${v.color.trim().toLowerCase()}-${v.size.trim().toLowerCase()}`;
      if (comboSet.has(comboKey)) {
        setErrorMessage(
          `Duplicate color and size combination (${v.color} / ${v.size}).`,
        );
        return;
      }
      comboSet.add(comboKey);

      const skuKey = v.sku.trim().toLowerCase();
      if (skuSet.has(skuKey)) {
        setErrorMessage(`Duplicate variant SKU (${v.sku}).`);
        return;
      }
      skuSet.add(skuKey);

      const selectedColor = COLOR_OPTIONS.find((item) => item.label === v.color);
      parsedVariants.push({
        id: v.id,
        sku: v.sku,
        color: v.color,
        color_hex: selectedColor?.hex ?? "#111827",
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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Product name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Basic Cotton T-Shirt"
            className="h-9"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="product-sku">Product SKU</Label>
          <Input
            id="product-sku"
            value={productSku}
            onChange={(e) => setProductSku(e.target.value)}
            placeholder="TSH-001"
            className="h-9"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Category</Label>
          <Select
            value={selectedCategoryId}
            onValueChange={(value) => setCategoryId(value ?? "")}
          >
            <SelectTrigger className="h-9 w-full">
              <SelectValue>
                {(val: string | null) =>
                  val
                    ? (categoryLabels[val] ?? "Select category")
                    : "Select category"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {availableCategories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select
            value={isActive ? "active" : "inactive"}
            onValueChange={(value) => setIsActive(value !== "inactive")}
          >
            <SelectTrigger className="h-9 w-full">
              <SelectValue>
                {(val: string | null) =>
                  val === "inactive" ? "Inactive" : "Active"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="product-image">Product image</Label>
          <div className="flex items-center gap-3">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Preview"
                className="size-10 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                <ImagePlus className="size-4" />
              </div>
            )}
            <Input
              ref={fileInputRef}
              id="product-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="h-9 cursor-pointer file:mr-2"
            />
            {previewUrl && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRemoveImage}
                className="h-9 shrink-0 gap-1 border-slate-200 px-3 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <X className="size-3.5" />
                <span>Remove</span>
              </Button>
            )}
          </div>
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A comfortable everyday cotton tee."
            rows={2}
          />
        </div>
      </div>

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
            onClick={addVariant}
            className="h-9 gap-1.5 border-slate-200 bg-white px-3 text-slate-700 hover:bg-slate-50"
          >
            <Plus className="size-4" />
            <span>Add variant</span>
          </Button>
        </div>

        <div className="space-y-3">
          {variants.map((variant, index) => (
            <div
              key={variant.id ?? index}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">
                  Variant {index + 1}
                </span>
                {variants.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove Variant ${index + 1}`}
                    onClick={() => removeVariant(index)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Color</Label>
                  <Select
                    value={variant.color}
                    onValueChange={(value) =>
                      updateVariant(index, {
                        color: value ?? COLOR_OPTIONS[0].label,
                      })
                    }
                  >
                    <SelectTrigger className="h-9 w-full">
                      <SelectValue>
                        {(val: string | null) => {
                          const current = COLOR_OPTIONS.find(
                            (item) => item.label === val,
                          );
                          return (
                            <span className="flex items-center gap-2">
                              {current && (
                                <span
                                  className="size-3 rounded-full border border-slate-300"
                                  style={{ backgroundColor: current.hex }}
                                />
                              )}
                              <span>{val ?? COLOR_OPTIONS[0].label}</span>
                            </span>
                          );
                        }}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {COLOR_OPTIONS.map((item) => (
                        <SelectItem key={item.label} value={item.label}>
                          <span
                            className="size-3 rounded-full border border-slate-300"
                            style={{ backgroundColor: item.hex }}
                          />
                          <span>{item.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Size</Label>
                  <Select
                    value={variant.size}
                    onValueChange={(value) =>
                      updateVariant(index, { size: value ?? SIZE_OPTIONS[0] })
                    }
                  >
                    <SelectTrigger className="h-9 w-full">
                      <SelectValue>
                        {(val: string | null) => val || SIZE_OPTIONS[0]}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {SIZE_OPTIONS.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`sku-${index}`}>Variant SKU</Label>
                  <Input
                    id={`sku-${index}`}
                    value={variant.sku}
                    onChange={(e) =>
                      updateVariant(index, { sku: e.target.value })
                    }
                    placeholder="TSH-BLK-M"
                    className="h-9"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select
                    disabled={!isActive}
                    value={isActive && variant.isActive ? "active" : "inactive"}
                    onValueChange={(value) =>
                      updateVariant(index, { isActive: value !== "inactive" })
                    }
                  >
                    <SelectTrigger className="h-9 w-full">
                      <SelectValue>
                        {(val: string | null) =>
                          val === "inactive" ? "Inactive" : "Active"
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`cost-${index}`}>Cost price (EGP)</Label>
                  <Input
                    id={`cost-${index}`}
                    type="number"
                    min="0"
                    step="0.01"
                    value={variant.costPrice}
                    onChange={(e) =>
                      updateVariant(index, { costPrice: e.target.value })
                    }
                    className="h-9"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`selling-${index}`}>Selling price (EGP)</Label>
                  <Input
                    id={`selling-${index}`}
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={variant.sellingPrice}
                    onChange={(e) =>
                      updateVariant(index, { sellingPrice: e.target.value })
                    }
                    placeholder="350"
                    className="h-9"
                  />
                </div>
              </div>
            </div>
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
