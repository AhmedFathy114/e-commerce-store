import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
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
import { useCustomers } from "@/features/customers/query/useCustomers";
import { useInventory } from "@/features/inventory/query/useInventory";
import OrderItemRow from "@/features/salesOrders/form/OrderItemRow";
import { useCreateSalesOrder } from "@/features/salesOrders/query/useCreateSalesOrder";
import { formatCurrency } from "@/lib/utils";
import type { OrderItemDraft } from "@/types/salesOrders";

interface CreateSalesOrderFormProps {
  onSuccess: () => void;
}

function getTodayDate() {
  return new Date().toISOString().split("T")[0];
}

function CreateSalesOrderForm({ onSuccess }: CreateSalesOrderFormProps) {
  const { data: customers = [] } = useCustomers();
  const { data: inventoryItems = [] } = useInventory();
  const { mutateAsync: createOrder, isPending } = useCreateSalesOrder();

  const activeCustomers = customers.filter((c) => c.is_active);
  const activeVariants = inventoryItems.filter(
    (item) => item.is_active && item.products?.is_active !== false,
  );

  const [customerId, setCustomerId] = useState("");
  const [orderDate, setOrderDate] = useState(getTodayDate);
  const [discount, setDiscount] = useState("0");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<OrderItemDraft[]>(() => {
    const first = activeVariants[0];
    return [
      {
        variant_id: first?.id ?? "",
        quantity: "1",
        unit_price: first ? String(first.selling_price) : "0",
      },
    ];
  });
  const [errorMessage, setErrorMessage] = useState("");

  const selectedCustomerId = customerId || (activeCustomers[0]?.id ?? "");

  function handleSelectVariant(index: number, variantId: string) {
    const selected = activeVariants.find((v) => v.id === variantId);
    setItems((prev) =>
      prev.map((row, i) =>
        i === index
          ? {
              ...row,
              variant_id: variantId,
              unit_price: selected
                ? String(selected.selling_price)
                : row.unit_price,
            }
          : row,
      ),
    );
  }

  function handleChangeField(
    index: number,
    field: "quantity" | "unit_price",
    value: string,
  ) {
    setItems((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  function handleAddItem() {
    const usedIds = new Set(items.map((row) => row.variant_id));
    const nextVariant =
      activeVariants.find((v) => !usedIds.has(v.id)) ?? activeVariants[0];
    setItems((prev) => [
      ...prev,
      {
        variant_id: nextVariant?.id ?? "",
        quantity: "1",
        unit_price: nextVariant ? String(nextVariant.selling_price) : "0",
      },
    ]);
  }

  function handleRemoveItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  const subtotal = items.reduce((sum, row) => {
    const qty = Number(row.quantity) || 0;
    const price = Number(row.unit_price) || 0;
    return sum + qty * price;
  }, 0);

  const parsedDiscount = Math.max(0, Number(discount) || 0);
  const total = Math.max(0, subtotal - parsedDiscount);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    if (items.length === 0) {
      setErrorMessage("Add at least one item to the order.");
      return;
    }

    const preparedItems = [];
    for (const row of items) {
      const qty = Number(row.quantity);
      const price = Number(row.unit_price);
      if (!row.variant_id) {
        setErrorMessage("Please select a product variant for every row.");
        return;
      }
      if (!Number.isInteger(qty) || qty <= 0) {
        setErrorMessage("Quantity must be a whole number greater than 0.");
        return;
      }
      if (Number.isNaN(price) || price < 0) {
        setErrorMessage("Unit price must be 0 or greater.");
        return;
      }
      preparedItems.push({
        variant_id: row.variant_id,
        quantity: qty,
        unit_price: price,
      });
    }

    if (parsedDiscount > subtotal) {
      setErrorMessage("Discount cannot exceed the subtotal.");
      return;
    }

    try {
      await createOrder({
        customer_id: selectedCustomerId || null,
        order_date: new Date(orderDate).toISOString(),
        discount: parsedDiscount,
        notes,
        items: preparedItems,
      });
      onSuccess();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to create sales order.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="order-customer">Customer</Label>
          <Select
            value={selectedCustomerId}
            onValueChange={(value) => setCustomerId(value ?? "")}
          >
            <SelectTrigger id="order-customer" className="h-10 w-full">
              <SelectValue>
                {(val: string | null) =>
                  activeCustomers.find((c) => c.id === val)?.full_name ??
                  "Select customer"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {activeCustomers.map((customer) => (
                <SelectItem key={customer.id} value={customer.id}>
                  {customer.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="order-date">Date</Label>
          <Input
            id="order-date"
            type="date"
            value={orderDate}
            onChange={(e) => setOrderDate(e.target.value)}
            className="h-10"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Order items</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddItem}
            disabled={activeVariants.length === 0}
            className="h-8 gap-1.5 rounded-lg border-slate-200 text-xs font-medium text-slate-700"
          >
            <Plus className="size-3.5" />
            <span>Add item</span>
          </Button>
        </div>

        <div className="grid grid-cols-[1fr_5.5rem_7rem_2.25rem] gap-2.5 text-xs font-medium text-slate-500">
          <span>Product / variant</span>
          <span>Qty</span>
          <span>Price</span>
          <span />
        </div>

        <div className="space-y-2.5">
          {items.map((row, index) => (
            <OrderItemRow
              key={index}
              item={row}
              index={index}
              variants={activeVariants}
              canRemove={items.length > 1}
              onSelectVariant={handleSelectVariant}
              onChangeField={handleChangeField}
              onRemove={handleRemoveItem}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="order-discount">Discount (EGP)</Label>
          <Input
            id="order-discount"
            type="number"
            min="0"
            step="0.01"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className="h-10 tabular-nums"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="order-notes">Notes</Label>
        <Textarea
          id="order-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional order notes..."
        />
      </div>

      <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
        <div className="flex items-center justify-between text-slate-600">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-slate-600">
          <span>Discount</span>
          <span className="tabular-nums">- {formatCurrency(parsedDiscount)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
          <span>Total</span>
          <span className="tabular-nums">{formatCurrency(total)}</span>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Orders start as pending. Confirm the order to deduct stock.
      </p>

      {errorMessage && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="h-10 w-full rounded-lg bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        {isPending ? "Creating order..." : "Create order"}
      </Button>
    </form>
  );
}

export default CreateSalesOrderForm;
