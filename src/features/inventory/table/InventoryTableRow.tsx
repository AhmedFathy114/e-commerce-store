import { Box } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { InventoryItem } from "@/types/inventory";

interface InventoryTableRowProps {
  item: InventoryItem;
}

const STATUS_STYLES = {
  in_stock: {
    label: "In Stock",
    badge: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  low_stock: {
    label: "Low Stock",
    badge: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  out_of_stock: {
    label: "Out of Stock",
    badge: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

function InventoryTableRow({ item }: InventoryTableRowProps) {
  const inv = Array.isArray(item.inventory)
    ? item.inventory[0]
    : item.inventory;
  const quantity = inv?.quantity ?? 0;
  const reorderLevel = inv?.low_stock_threshold ?? 5;

  const statusKey =
    quantity === 0
      ? "out_of_stock"
      : quantity <= reorderLevel
        ? "low_stock"
        : "in_stock";
  const statusStyle = STATUS_STYLES[statusKey];

  const updatedAt = inv?.updated_at ?? item.updated_at;
  const formattedDate = updatedAt
    ? new Date(updatedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

  const isRowInactive = !item.is_active || item.products?.is_active === false;

  return (
    <TableRow
      className={`border-slate-100 hover:bg-slate-50/60 ${
        isRowInactive ? "opacity-65" : ""
      }`}
    >
      <TableCell className="px-5 py-3.5 text-left">
        <div className="flex items-center gap-3 overflow-hidden">
          {item.products?.main_image_url ? (
            <img
              src={item.products.main_image_url}
              alt={item.products.name}
              className="size-10 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
              <Box className="size-4" />
            </div>
          )}
          <span className="truncate font-semibold text-slate-900">
            {item.products?.name ?? "Unknown product"}
          </span>
        </div>
      </TableCell>

      <TableCell className="truncate px-3 py-3.5 text-center text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          {item.color_hex && (
            <span
              className="size-2.5 shrink-0 rounded-full border border-slate-200"
              style={{ backgroundColor: item.color_hex }}
            />
          )}
          <span>
            {item.color} / {item.size}
          </span>
        </span>
      </TableCell>

      <TableCell className="truncate px-3 py-3.5 text-center font-medium text-slate-600">
        {item.sku}
      </TableCell>

      <TableCell className="px-3 py-3.5 text-center font-semibold tabular-nums text-slate-900">
        {quantity}
      </TableCell>

      <TableCell className="px-3 py-3.5 text-center tabular-nums text-slate-600">
        {reorderLevel}
      </TableCell>

      <TableCell className="px-3 py-3.5 text-center">
        <Badge className={`px-2.5 py-1 ${statusStyle.badge}`}>
          <span className={`size-1.5 rounded-full ${statusStyle.dot}`} />
          {statusStyle.label}
        </Badge>
      </TableCell>

      <TableCell className="whitespace-nowrap px-4 py-3.5 text-center text-slate-500">
        {formattedDate}
      </TableCell>
    </TableRow>
  );
}

export default InventoryTableRow;
