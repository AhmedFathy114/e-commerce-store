import { Eye, MoreVertical, Pencil, Trash2 } from "lucide-react";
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
import type { Supplier } from "@/types/suppliers";

interface SuppliersTableRowProps {
  supplier: Supplier;
  onView: (supplier: Supplier) => void;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
}

function SuppliersTableRow({
  supplier,
  onView,
  onEdit,
  onDelete,
}: SuppliersTableRowProps) {
  return (
    <TableRow
      className={`border-slate-100 hover:bg-slate-50/60 ${
        supplier.is_active ? "" : "opacity-65"
      }`}
    >
      <TableCell className="truncate px-4 py-3.5 text-center font-semibold text-slate-900">
        {supplier.name}
      </TableCell>

      <TableCell className="truncate px-3 py-3.5 text-center text-slate-600">
        {supplier.company_name || "—"}
      </TableCell>

      <TableCell className="truncate px-3 py-3.5 text-center tabular-nums text-slate-600">
        {supplier.phone || "—"}
      </TableCell>

      <TableCell className="truncate px-3 py-3.5 text-center text-slate-600">
        {supplier.email || "—"}
      </TableCell>

      <TableCell className="truncate px-3 py-3.5 text-center text-slate-600">
        {supplier.address || "—"}
      </TableCell>

      <TableCell className="px-3 py-3.5 text-center">
        <Badge
          className={
            supplier.is_active
              ? "bg-emerald-50 px-2.5 py-1 text-emerald-700"
              : "bg-slate-100 px-2.5 py-1 text-slate-600"
          }
        >
          <span
            className={`size-1.5 rounded-full ${
              supplier.is_active ? "bg-emerald-500" : "bg-slate-400"
            }`}
          />
          {supplier.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>

      <TableCell className="px-4 py-3.5 text-center">
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Actions for ${supplier.name}`}
                  className="text-slate-500 hover:text-slate-900"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => onView(supplier)}>
                <Eye className="size-4" />
                <span>View</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(supplier)}>
                <Pencil className="size-4" />
                <span>Edit</span>
              </DropdownMenuItem>
              {supplier.is_active && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => onDelete(supplier)}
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

export default SuppliersTableRow;
