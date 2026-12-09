import Pagination from "@/components/shared/Pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useInventory } from "@/features/inventory/query/useInventory";
import InventoryTableRow from "@/features/inventory/table/InventoryTableRow";
import InventoryTableSkeleton from "@/features/inventory/table/InventoryTableSkeleton";
import type {
  InventoryFilters,
  InventoryItem,
  InventorySortOption,
} from "@/types/inventory";

interface InventoryTableProps {
  filters: InventoryFilters;
  onUpdateFilters: (patch: Partial<InventoryFilters>) => void;
}

const PAGE_SIZE = 10;

const SORT_LABELS: Record<InventorySortOption, string> = {
  name_asc: "Sort name ↑",
  stock_asc: "Lowest stock",
  updated_desc: "Last updated",
};

function getItemStock(item: InventoryItem) {
  const inv = Array.isArray(item.inventory)
    ? item.inventory[0]
    : item.inventory;
  const quantity = inv?.quantity ?? 0;
  const threshold = inv?.low_stock_threshold ?? 5;
  const status =
    quantity === 0
      ? "out_of_stock"
      : quantity <= threshold
        ? "low_stock"
        : "in_stock";
  const updatedAt = inv?.updated_at ?? item.updated_at ?? "";
  return { quantity, status, updatedAt };
}

function InventoryTable({ filters, onUpdateFilters }: InventoryTableProps) {
  const { data: items = [], isPending, isError, error } = useInventory();

  const searchQuery = filters.search.trim().toLowerCase();

  const filteredItems = items
    .filter((item) => {
      const { status } = getItemStock(item);

      if (filters.status !== "all" && status !== filters.status) {
        return false;
      }

      if (!searchQuery) return true;

      const matchName = (item.products?.name ?? "")
        .toLowerCase()
        .includes(searchQuery);
      const matchSku = item.sku.toLowerCase().includes(searchQuery);
      const matchVariant = `${item.color} ${item.size}`
        .toLowerCase()
        .includes(searchQuery);

      return matchName || matchSku || matchVariant;
    })
    .sort((a, b) => {
      if (filters.sort === "stock_asc") {
        return getItemStock(a).quantity - getItemStock(b).quantity;
      }
      if (filters.sort === "updated_desc") {
        return (
          new Date(getItemStock(b).updatedAt || 0).getTime() -
          new Date(getItemStock(a).updatedAt || 0).getTime()
        );
      }
      return (a.products?.name ?? "").localeCompare(b.products?.name ?? "");
    });

  const totalCount = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(filters.page, totalPages);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900">
              Stock levels
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-indigo-600">
              <span className="size-1.5 rounded-full bg-indigo-600" />
              {totalCount.toLocaleString("en-EG")}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Inventory by product variant
          </p>
        </div>

        <Select
          value={filters.sort}
          onValueChange={(value) =>
            onUpdateFilters({
              sort: (value as InventorySortOption) ?? "name_asc",
              page: 1,
            })
          }
        >
          <SelectTrigger className="h-9 min-w-36 rounded-lg border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
            <SelectValue>
              {(val: string | null) =>
                val
                  ? (SORT_LABELS[val as InventorySortOption] ?? "Sort name ↑")
                  : "Sort name ↑"
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="name_asc">Sort name ↑</SelectItem>
            <SelectItem value="stock_asc">Lowest stock</SelectItem>
            <SelectItem value="updated_desc">Last updated</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isError ? (
        <div className="px-6 py-12 text-center text-sm font-medium text-red-600">
          {error instanceof Error
            ? error.message
            : "Failed to load inventory levels."}
        </div>
      ) : (
        <Table className="w-full table-fixed">
          <TableHeader>
            <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="w-[25%] px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Product
              </TableHead>
              <TableHead className="w-[13%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Variant
              </TableHead>
              <TableHead className="w-[18%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                SKU
              </TableHead>
              <TableHead className="w-[10%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Quantity
              </TableHead>
              <TableHead className="w-[12%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Reorder level
              </TableHead>
              <TableHead className="w-[11%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Status
              </TableHead>
              <TableHead className="w-[11%] px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Last updated
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isPending ? (
              <InventoryTableSkeleton />
            ) : paginatedItems.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="px-6 py-14 text-center text-sm text-slate-500"
                >
                  No inventory items found.
                </TableCell>
              </TableRow>
            ) : (
              paginatedItems.map((item) => (
                <InventoryTableRow key={item.id} item={item} />
              ))
            )}
          </TableBody>
        </Table>
      )}

      {totalPages > 1 && (
        <div className="border-t border-slate-100 px-6 py-4">
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={(nextPage) => onUpdateFilters({ page: nextPage })}
          />
        </div>
      )}
    </div>
  );
}

export default InventoryTable;
