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
import { useSalesOrders } from "@/features/salesOrders/query/useSalesOrders";
import SalesOrderDetailsModal from "@/features/salesOrders/SalesOrderDetailsModal";
import SalesOrdersTableRow from "@/features/salesOrders/table/SalesOrdersTableRow";
import SalesOrdersTableSkeleton from "@/features/salesOrders/table/SalesOrdersTableSkeleton";
import type {
  SalesOrder,
  SalesOrderFilters,
  SalesOrderSortOption,
} from "@/types/salesOrders";

interface SalesOrdersTableProps {
  filters: SalesOrderFilters;
  onUpdateFilters: (patch: Partial<SalesOrderFilters>) => void;
}

const PAGE_SIZE = 10;

const SORT_LABELS: Record<SalesOrderSortOption, string> = {
  newest: "Newest",
  total_desc: "Highest total",
  order_number: "Order ID",
};

function SalesOrdersTable({ filters, onUpdateFilters }: SalesOrdersTableProps) {
  const { data: orders = [], isPending, isError, error } = useSalesOrders();
  const [viewingOrder, setViewingOrder] = useState<SalesOrder | null>(null);

  const searchQuery = filters.search.trim().toLowerCase();

  const filteredOrders = orders
    .filter((order) => {
      if (filters.status !== "all" && order.status !== filters.status) {
        return false;
      }

      if (filters.from) {
        const orderDay = order.order_date.slice(0, 10);
        if (orderDay < filters.from) return false;
      }

      if (filters.to) {
        const orderDay = order.order_date.slice(0, 10);
        if (orderDay > filters.to) return false;
      }

      if (!searchQuery) return true;

      const matchNumber = order.order_number
        .toLowerCase()
        .includes(searchQuery);
      const matchCustomer = (order.customers?.full_name ?? "walk-in customer")
        .toLowerCase()
        .includes(searchQuery);

      return matchNumber || matchCustomer;
    })
    .sort((a, b) => {
      if (filters.sort === "total_desc") {
        return Number(b.total_amount) - Number(a.total_amount);
      }
      if (filters.sort === "order_number") {
        return a.order_number.localeCompare(b.order_number);
      }
      return (
        new Date(b.order_date).getTime() - new Date(a.order_date).getTime()
      );
    });

  const totalCount = filteredOrders.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(filters.page, totalPages);
  const paginatedOrders = filteredOrders.slice(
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
                All orders
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-indigo-600">
                <span className="size-1.5 rounded-full bg-indigo-600" />
                {totalCount.toLocaleString("en-EG")}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Track and manage customer orders
            </p>
          </div>

          <Select
            value={filters.sort}
            onValueChange={(value) =>
              onUpdateFilters({
                sort: (value as SalesOrderSortOption) ?? "newest",
                page: 1,
              })
            }
          >
            <SelectTrigger className="h-9 min-w-36 rounded-lg border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
              <SelectValue>
                {(val: string | null) =>
                  val
                    ? (SORT_LABELS[val as SalesOrderSortOption] ?? "Newest")
                    : "Newest"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="total_desc">Highest total</SelectItem>
              <SelectItem value="order_number">Order ID</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isError ? (
          <div className="px-6 py-12 text-center text-sm font-medium text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load sales orders."}
          </div>
        ) : (
          <Table className="w-full table-fixed">
            <TableHeader>
              <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                <TableHead className="w-[15%] px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Order ID
                </TableHead>
                <TableHead className="w-[19%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Customer
                </TableHead>
                <TableHead className="w-[14%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Date
                </TableHead>
                <TableHead className="w-[11%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Items
                </TableHead>
                <TableHead className="w-[15%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Total
                </TableHead>
                <TableHead className="w-[16%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </TableHead>
                <TableHead className="w-[10%] px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isPending ? (
                <SalesOrdersTableSkeleton />
              ) : paginatedOrders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="px-6 py-14 text-center text-sm text-slate-500"
                  >
                    No sales orders found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedOrders.map((order) => (
                  <SalesOrdersTableRow
                    key={order.id}
                    order={order}
                    onView={setViewingOrder}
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

      <SalesOrderDetailsModal
        order={viewingOrder}
        onClose={() => setViewingOrder(null)}
      />
    </>
  );
}

export default SalesOrdersTable;
