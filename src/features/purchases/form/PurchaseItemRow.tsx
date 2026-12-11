import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { InventoryItem } from "@/types/inventory";
import type { PurchaseItemDraft } from "@/types/purchases";

interface PurchaseItemRowProps {
  item: PurchaseItemDraft;
  index: number;
  variants: InventoryItem[];
  canRemove: boolean;
  onSelectVariant: (index: number, variantId: string) => void;
  onChangeField: (
    index: number,
    field: "quantity" | "unit_cost",
    value: string,
  ) => void;
  onRemove: (index: number) => void;
}

function getStockQuantity(item: InventoryItem) {
  const inv = Array.isArray(item.inventory)
    ? item.inventory[0]
    : item.inventory;
  return inv?.quantity ?? 0;
}

function PurchaseItemRow({
  item,
  index,
  variants,
  canRemove,
  onSelectVariant,
  onChangeField,
  onRemove,
}: PurchaseItemRowProps) {
  return (
    <div className="grid grid-cols-[1fr_5.5rem_7rem_2.25rem] items-center gap-2.5">
      <Select
        value={item.variant_id}
        onValueChange={(value) => onSelectVariant(index, value ?? "")}
      >
        <SelectTrigger className="h-10 w-full">
          <SelectValue>
            {(val: string | null) => {
              const found = variants.find((v) => v.id === val);
              if (!found) return "Select product / variant";
              return `${found.products?.name ?? "Product"} · ${found.color}/${found.size} (${getStockQuantity(found)} in stock)`;
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="max-h-60">
          {variants.map((variant) => (
            <SelectItem key={variant.id} value={variant.id}>
              {variant.products?.name ?? "Product"} · {variant.color}/
              {variant.size} ({getStockQuantity(variant)} in stock)
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Input
        type="number"
        min="1"
        step="1"
        value={item.quantity}
        onChange={(e) => onChangeField(index, "quantity", e.target.value)}
        className="h-10 tabular-nums"
      />

      <Input
        type="number"
        min="0"
        step="0.01"
        value={item.unit_cost}
        onChange={(e) => onChangeField(index, "unit_cost", e.target.value)}
        className="h-10 tabular-nums"
      />

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={!canRemove}
        onClick={() => onRemove(index)}
        aria-label="Remove item"
        className="text-slate-400 hover:text-red-600"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}

export default PurchaseItemRow;
