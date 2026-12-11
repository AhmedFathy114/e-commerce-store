import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import type { Purchase, PurchaseStatus } from "@/types/purchases";

interface PurchasesTableRowProps {
  purchase: Purchase;
  onView: (purchase: Purchase) => void;
}

const STATUS_STYLES: Record<
  PurchaseStatus,
  { label: string; badge: string; dot: string }
> = {
  draft: {
    label: "Draft",
    badge: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  received: {
    label: "Received",
    badge: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

function PurchasesTableRow({ purchase, onView }: PurchasesTableRowProps) {
  const statusStyle = STATUS_STYLES[purchase.status];
  const itemsCount = purchase.purchase_items.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const formattedDate = new Date(purchase.purchase_date).toLocaleDateString(
    "en-GB",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  );

  return (
    <TableRow className="border-slate-100 hover:bg-slate-50/60">
      <TableCell className="truncate px-5 py-3.5 text-center font-semibold text-slate-900">
        #{purchase.purchase_number}
      </TableCell>

      <TableCell className="truncate px-3 py-3.5 text-center text-slate-600">
        {purchase.suppliers?.name ?? "Unknown supplier"}
      </TableCell>

      <TableCell className="whitespace-nowrap px-3 py-3.5 text-center text-slate-500">
        {formattedDate}
      </TableCell>

      <TableCell className="px-3 py-3.5 text-center tabular-nums text-slate-600">
        {itemsCount} {itemsCount === 1 ? "item" : "items"}
      </TableCell>

      <TableCell className="px-3 py-3.5 text-center font-semibold tabular-nums text-slate-900">
        {formatCurrency(purchase.total_amount)}
      </TableCell>

      <TableCell className="px-3 py-3.5 text-center">
        <Badge className={`px-2.5 py-1 ${statusStyle.badge}`}>
          <span className={`size-1.5 rounded-full ${statusStyle.dot}`} />
          {statusStyle.label}
        </Badge>
      </TableCell>

      <TableCell className="px-4 py-3.5 text-center">
        <div className="flex justify-center">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onView(purchase)}
            aria-label={`View purchase ${purchase.purchase_number}`}
            className="text-slate-500 hover:text-slate-900"
          >
            <Eye className="size-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default PurchasesTableRow;
