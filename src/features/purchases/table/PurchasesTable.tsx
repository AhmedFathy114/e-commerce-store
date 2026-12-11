import { useState } from "react";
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
import PurchaseDetailsModal from "@/features/purchases/PurchaseDetailsModal";
import { usePurchases } from "@/features/purchases/query/usePurchases";
import PurchasesTableRow from "@/features/purchases/table/PurchasesTableRow";
import PurchasesTableSkeleton from "@/features/purchases/table/PurchasesTableSkeleton";
import type {
  Purchase,
  PurchaseFilters,
  PurchaseSortOption,
} from "@/types/purchases";

interface PurchasesTableProps {
  filters: PurchaseFilters;
  onUpdateFilters: (patch: Partial<PurchaseFilters>) => void;
}

const PAGE_SIZE = 10;

const SORT_LABELS: Record<PurchaseSortOption, string> = {
  newest: "Newest",
  total_desc: "Highest total",
  purchase_number: "Purchase ID",
};

function PurchasesTable({ filters, onUpdateFilters }: PurchasesTableProps) {
  const { data: purchases = [], isPending, isError, error } = usePurchases();
  const [viewingPurchase, setViewingPurchase] = useState<Purchase | null>(null);

  const searchQuery = filters.search.trim().toLowerCase();

  const filteredPurchases = purchases
    .filter((purchase) => {
      if (filters.status !== "all" && purchase.status !== filters.status) {
        return false;
      }

      if (filters.from) {
        const purchaseDay = purchase.purchase_date.slice(0, 10);
        if (purchaseDay < filters.from) return false;
      }

      if (filters.to) {
        const purchaseDay = purchase.purchase_date.slice(0, 10);
        if (purchaseDay > filters.to) return false;
      }

      if (!searchQuery) return true;

      const matchNumber = purchase.purchase_number
        .toLowerCase()
        .includes(searchQuery);
      const matchSupplier = (purchase.suppliers?.name ?? "")
        .toLowerCase()
        .includes(searchQuery);

      return matchNumber || matchSupplier;
    })
    .sort((a, b) => {
      if (filters.sort === "total_desc") {
        return Number(b.total_amount) - Number(a.total_amount);
      }
      if (filters.sort === "purchase_number") {
        return a.purchase_number.localeCompare(b.purchase_number);
      }
      return (
        new Date(b.purchase_date).getTime() -
        new Date(a.purchase_date).getTime()
      );
    });

  const totalCount = filteredPurchases.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(filters.page, totalPages);
  const paginatedPurchases = filteredPurchases.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-slate-900">
                Purchase orders
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-indigo-600">
                <span className="size-1.5 rounded-full bg-indigo-600" />
                {totalCount.toLocaleString("en-EG")}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Keep your stock replenished
            </p>
          </div>

          <Select
            value={filters.sort}
            onValueChange={(value) =>
              onUpdateFilters({
                sort: (value as PurchaseSortOption) ?? "newest",
                page: 1,
              })
            }
          >
            <SelectTrigger className="h-9 min-w-36 rounded-lg border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
              <SelectValue>
                {(val: string | null) =>
                  val
                    ? (SORT_LABELS[val as PurchaseSortOption] ?? "Newest")
                    : "Newest"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="total_desc">Highest total</SelectItem>
              <SelectItem value="purchase_number">Purchase ID</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isError ? (
          <div className="px-6 py-12 text-center text-sm font-medium text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load purchases."}
          </div>
        ) : (
          <Table className="w-full table-fixed">
            <TableHeader>
              <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                <TableHead className="w-[15%] px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Purchase ID
                </TableHead>
                <TableHead className="w-[21%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Supplier
                </TableHead>
                <TableHead className="w-[14%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Date
                </TableHead>
                <TableHead className="w-[11%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Items
                </TableHead>
                <TableHead className="w-[14%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Total
                </TableHead>
                <TableHead className="w-[15%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </TableHead>
                <TableHead className="w-[10%] px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isPending ? (
                <PurchasesTableSkeleton />
              ) : paginatedPurchases.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="px-6 py-14 text-center text-sm text-slate-500"
                  >
                    No purchases found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedPurchases.map((purchase) => (
                  <PurchasesTableRow
                    key={purchase.id}
                    purchase={purchase}
                    onView={setViewingPurchase}
                  />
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

      <PurchaseDetailsModal
        purchase={viewingPurchase}
        onClose={() => setViewingPurchase(null)}
      />
    </>
  );
}

export default PurchasesTable;
