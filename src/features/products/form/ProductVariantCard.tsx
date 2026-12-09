import { Trash2 } from "lucide-react";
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
import type { VariantDraft } from "@/types/products";

const COLOR_OPTIONS = [
  { label: "Red", hex: "#EF4444" },
  { label: "Green", hex: "#22C55E" },
  { label: "Blue", hex: "#3B82F6" },
  { label: "Black", hex: "#111827" },
];

const SIZE_OPTIONS = ["XS", "SM", "M", "LG", "XL", "2XL", "3XL"];

interface ProductVariantCardProps {
  variant: VariantDraft;
  index: number;
  productActive: boolean;
  canRemove: boolean;
  onChange: (patch: Partial<VariantDraft>) => void;
  onRemove: () => void;
}

function ProductVariantCard({
  variant,
  index,
  productActive,
  canRemove,
  onChange,
  onRemove,
}: ProductVariantCardProps) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-900">
          Variant {index + 1}
        </span>
        {canRemove && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove Variant ${index + 1}`}
            onClick={onRemove}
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
              onChange({ color: value ?? COLOR_OPTIONS[0].label })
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
              onChange({ size: value ?? SIZE_OPTIONS[0] })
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
            onChange={(e) => onChange({ sku: e.target.value })}
            placeholder="TSH-BLK-M"
            className="h-9"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select
            disabled={!productActive}
            value={productActive && variant.isActive ? "active" : "inactive"}
            onValueChange={(value) =>
              onChange({ isActive: value !== "inactive" })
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
            onChange={(e) => onChange({ costPrice: e.target.value })}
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
            onChange={(e) => onChange({ sellingPrice: e.target.value })}
            placeholder="350"
            className="h-9"
          />
        </div>
      </div>
    </div>
  );
}

export default ProductVariantCard;
