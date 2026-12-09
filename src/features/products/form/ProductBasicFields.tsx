import type { ChangeEvent, RefObject } from "react";
import { ImagePlus, X } from "lucide-react";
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
import type { Category } from "@/types/categories";

interface ProductBasicFieldsProps {
  name: string;
  onNameChange: (value: string) => void;
  productSku: string;
  onSkuChange: (value: string) => void;
  selectedCategoryId: string;
  onCategoryChange: (value: string) => void;
  categories: Category[];
  isActive: boolean;
  onStatusChange: (value: string | null) => void;
  previewUrl: string | null;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: () => void;
  description: string;
  onDescriptionChange: (value: string) => void;
}

function ProductBasicFields({
  name,
  onNameChange,
  productSku,
  onSkuChange,
  selectedCategoryId,
  onCategoryChange,
  categories,
  isActive,
  onStatusChange,
  previewUrl,
  fileInputRef,
  onFileChange,
  onRemoveImage,
  description,
  onDescriptionChange,
}: ProductBasicFieldsProps) {
  const categoryLabels: Record<string, string> = Object.fromEntries(
    categories.map((cat) => [cat.id, cat.name]),
  );

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Product name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Basic Cotton T-Shirt"
          className="h-9"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="product-sku">Product SKU</Label>
        <Input
          id="product-sku"
          value={productSku}
          onChange={(e) => onSkuChange(e.target.value)}
          placeholder="TSH-001"
          className="h-9"
        />
      </div>

      <div className="space-y-1.5">
        <Label>Category</Label>
        <Select
          value={selectedCategoryId}
          onValueChange={(value) => onCategoryChange(value ?? "")}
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
            {categories.map((cat) => (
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
          onValueChange={onStatusChange}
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
            onChange={onFileChange}
            className="h-9 cursor-pointer file:mr-2"
          />
          {previewUrl && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRemoveImage}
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
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="A comfortable everyday cotton tee."
          rows={2}
        />
      </div>
    </div>
  );
}

export default ProductBasicFields;
