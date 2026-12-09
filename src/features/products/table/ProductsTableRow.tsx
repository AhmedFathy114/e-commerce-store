import { Eye, MoreVertical, Package, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import type { Product, StockStatus } from "@/types/products";

const STATUS_STYLE: Record<
  StockStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  in_stock: {
    label: "In Stock",
    badgeClass: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  low_stock: {
    label: "Low Stock",
    badgeClass: "bg-amber-50 text-amber-700",
    dotClass: "bg-amber-500",
  },
  out_of_stock: {
    label: "Out of Stock",
    badgeClass: "bg-red-50 text-red-700",
    dotClass: "bg-red-500",
  },
};

interface ProductsTableRowProps {
  product: Product;
  status: StockStatus;
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

function ProductsTableRow({
  product,
  status,
  onView,
  onEdit,
  onDelete,
}: ProductsTableRowProps) {
  const firstVariant = product.product_variants[0];
  const totalStock = product.product_variants.reduce(
    (sum, v) => sum + (v.inventory?.quantity ?? 0),
    0,
  );
  const statusStyle = STATUS_STYLE[status];
  const variantCount = product.product_variants.length;

  return (
    <TableRow
      className={`border-slate-100 hover:bg-slate-50/60 ${
        product.is_active ? "" : "opacity-65"
      }`}
    >
      <TableCell className="px-5 py-3.5 text-left">
        <div className="flex items-center gap-3 overflow-hidden">
          {product.main_image_url ? (
            <img
              src={product.main_image_url}
              alt={product.name}
              className="size-10 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
              <Package className="size-5" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate font-semibold text-slate-900">
                {product.name}
              </p>
              {!product.is_active && (
                <Badge className="bg-slate-100 px-1.5 py-0 text-[10px] text-slate-600">
                  Inactive
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {variantCount} {variantCount === 1 ? "variant" : "variants"}
            </p>
          </div>
        </div>
      </TableCell>

      <TableCell className="truncate px-2 py-3.5 text-center font-medium text-slate-600">
        {product.sku ?? "—"}
      </TableCell>

      <TableCell className="truncate px-2 py-3.5 text-center text-slate-600">
        {product.categories?.name ?? "Uncategorized"}
      </TableCell>

      <TableCell className="px-2 py-3.5 text-center font-medium tabular-nums text-slate-800">
        {firstVariant ? formatCurrency(firstVariant.selling_price) : "—"}
      </TableCell>

      <TableCell className="px-2 py-3.5 text-center tabular-nums text-slate-600">
        {firstVariant ? formatCurrency(firstVariant.cost_price) : "—"}
      </TableCell>

      <TableCell className="px-2 py-3.5 text-center tabular-nums text-slate-700">
        {totalStock} {totalStock === 1 ? "unit" : "units"}
      </TableCell>

      <TableCell className="px-2 py-3.5 text-center">
        <Badge className={`px-2.5 py-1 ${statusStyle.badgeClass}`}>
          <span className={`size-1.5 rounded-full ${statusStyle.dotClass}`} />
          {statusStyle.label}
        </Badge>
      </TableCell>

      <TableCell className="px-3 py-3.5 text-center">
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Actions for ${product.name}`}
                  className="text-slate-500 hover:text-slate-900"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => onView(product)}>
                <Eye className="size-4" />
                <span>View</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(product)}>
                <Pencil className="size-4" />
                <span>Edit</span>
              </DropdownMenuItem>
              {product.is_active && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => onDelete(product)}
                  >
                    <Trash2 className="size-4" />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  );
}

export default ProductsTableRow;
