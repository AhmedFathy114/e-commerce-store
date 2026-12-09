import { FolderTree, MoreVertical, Pencil, Trash2 } from "lucide-react";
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
import type { Category } from "@/types/categories";

interface CategoriesTableRowProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

function CategoriesTableRow({
  category,
  onEdit,
  onDelete,
}: CategoriesTableRowProps) {
  const productCount = category.products?.length ?? 0;

  return (
    <TableRow
      className={`border-slate-100 hover:bg-slate-50/60 ${
        category.is_active ? "" : "opacity-65"
      }`}
    >
      <TableCell className="px-5 py-3.5 text-left">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <FolderTree className="size-4" strokeWidth={1.85} />
          </div>
          <span className="truncate font-semibold text-slate-900">
            {category.name}
          </span>
        </div>
      </TableCell>

      <TableCell className="truncate px-3 py-3.5 text-center">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          {category.slug}
        </span>
      </TableCell>

      <TableCell className="truncate px-3 py-3.5 text-center text-slate-600">
        {category.description || "—"}
      </TableCell>

      <TableCell className="px-3 py-3.5 text-center">
        <Badge className="bg-indigo-50 px-2.5 py-1 text-indigo-700">
          {productCount} {productCount === 1 ? "product" : "products"}
        </Badge>
      </TableCell>

      <TableCell className="px-3 py-3.5 text-center">
        <Badge
          className={
            category.is_active
              ? "bg-emerald-50 px-2.5 py-1 text-emerald-700"
              : "bg-slate-100 px-2.5 py-1 text-slate-600"
          }
        >
          <span
            className={`size-1.5 rounded-full ${
              category.is_active ? "bg-emerald-500" : "bg-slate-400"
            }`}
          />
          {category.is_active ? "Active" : "Inactive"}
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
                  aria-label={`Actions for ${category.name}`}
                  className="text-slate-500 hover:text-slate-900"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => onEdit(category)}>
                <Pencil className="size-4" />
                <span>Edit</span>
              </DropdownMenuItem>
              {category.is_active && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => onDelete(category)}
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

export default CategoriesTableRow;
