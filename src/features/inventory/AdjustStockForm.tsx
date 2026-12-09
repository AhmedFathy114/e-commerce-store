import { useState, type FormEvent } from "react";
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
import { useCreateStockMovement } from "@/features/inventory/query/useCreateStockMovement";
import { useInventory } from "@/features/inventory/query/useInventory";
import type { MovementType } from "@/types/inventory";

interface AdjustStockFormProps {
  onSuccess: () => void;
}

function AdjustStockForm({ onSuccess }: AdjustStockFormProps) {
  const { data: items = [] } = useInventory();
  const { mutateAsync: createMovement, isPending } = useCreateStockMovement();

  const activeItems = items.filter(
    (item) => item.is_active && item.products?.is_active !== false,
  );

  const [variantId, setVariantId] = useState("");
  const [movementType, setMovementType] = useState<MovementType>("IN");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const activeVariantId = variantId || activeItems[0]?.id || "";
  const selectedItem = activeItems.find((item) => item.id === activeVariantId);
  const selectedInv = selectedItem
    ? Array.isArray(selectedItem.inventory)
      ? selectedItem.inventory[0]
      : selectedItem.inventory
    : null;
  const currentStock = selectedInv?.quantity ?? 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    if (!activeVariantId) {
      setErrorMessage("Please select a product variant.");
      return;
    }

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty <= 0) {
      setErrorMessage("Quantity must be a whole number greater than 0.");
      return;
    }

    if (movementType === "OUT" && parsedQty > currentStock) {
      setErrorMessage(
        `Cannot remove ${parsedQty} units. Only ${currentStock} units available in stock.`,
      );
      return;
    }

    if (!reason.trim()) {
      setErrorMessage("Reason is required.");
      return;
    }

    try {
      await createMovement({
        variant_id: activeVariantId,
        movement_type: movementType,
        quantity: parsedQty,
        reason,
        notes,
      });
      onSuccess();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to adjust stock.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="adjust-variant">Product variant *</Label>
        <Select
          value={activeVariantId}
          onValueChange={(value) => setVariantId(value ?? "")}
        >
          <SelectTrigger id="adjust-variant" className="h-10 w-full">
            <SelectValue>
              {(val: string | null) => {
                const found = activeItems.find((item) => item.id === val);
                if (!found) return "Select variant";
                const inv = Array.isArray(found.inventory)
                  ? found.inventory[0]
                  : found.inventory;
                return `${found.products?.name ?? "Product"} — ${found.color} / ${found.size} (${inv?.quantity ?? 0} in stock)`;
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-64">
            {activeItems.map((item) => {
              const inv = Array.isArray(item.inventory)
                ? item.inventory[0]
                : item.inventory;
              return (
                <SelectItem key={item.id} value={item.id}>
                  {item.products?.name ?? "Product"} — {item.color} /{" "}
                  {item.size} ({inv?.quantity ?? 0} in stock)
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="adjust-type">Movement type *</Label>
          <Select
            value={movementType}
            onValueChange={(value) =>
              setMovementType((value as MovementType) ?? "IN")
            }
          >
            <SelectTrigger id="adjust-type" className="h-10 w-full">
              <SelectValue>
                {(val: string | null) =>
                  val === "OUT" ? "Stock Out (-)" : "Stock In (+)"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="IN">Stock In (+)</SelectItem>
              <SelectItem value="OUT">Stock Out (-)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="adjust-qty">Quantity *</Label>
          <Input
            id="adjust-qty"
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 10"
            className="h-10"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="adjust-reason">Reason *</Label>
        <Input
          id="adjust-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Manual restock, damaged items, stock count"
          className="h-10"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="adjust-notes">Notes</Label>
        <Textarea
          id="adjust-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional details about this stock adjustment..."
        />
      </div>

      {errorMessage && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      <Modal.Footer>
        <Modal.Close
          render={
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              className="h-9 rounded-lg"
            />
          }
        >
          Cancel
        </Modal.Close>
        <Button
          type="submit"
          disabled={isPending}
          className="h-9 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
        >
          {isPending ? "Saving..." : "Save adjustment"}
        </Button>
      </Modal.Footer>
    </form>
  );
}

export default AdjustStockForm;
