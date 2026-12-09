import { useState } from "react";
import Modal from "@/components/shared/Modal";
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
import CustomerDetailsModal from "@/features/customers/CustomerDetailsModal";
import CustomerForm from "@/features/customers/CustomerForm";
import DeleteCustomerModal from "@/features/customers/DeleteCustomerModal";
import { useCustomers } from "@/features/customers/query/useCustomers";
import CustomersTableRow from "@/features/customers/table/CustomersTableRow";
import CustomersTableSkeleton from "@/features/customers/table/CustomersTableSkeleton";
import type {
  Customer,
  CustomerFilters,
  CustomerSortOption,
} from "@/types/customers";

interface CustomersTableProps {
  filters: CustomerFilters;
  onUpdateFilters: (patch: Partial<CustomerFilters>) => void;
}

const PAGE_SIZE = 10;

const SORT_LABELS: Record<CustomerSortOption, string> = {
  name_asc: "Sort name ↑",
  newest: "Newest",
  orders_desc: "Most orders",
};

function CustomersTable({ filters, onUpdateFilters }: CustomersTableProps) {
  const { data: customers = [], isPending, isError, error } = useCustomers();

  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(
    null,
  );

  const searchQuery = filters.search.trim().toLowerCase();

  const filteredCustomers = customers
    .filter((customer) => {
      if (!searchQuery) return true;
      const matchName = customer.full_name.toLowerCase().includes(searchQuery);
      const matchPhone = (customer.phone ?? "")
        .toLowerCase()
        .includes(searchQuery);
      const matchEmail = (customer.email ?? "")
        .toLowerCase()
        .includes(searchQuery);
      const matchAddress = (customer.address ?? "")
        .toLowerCase()
        .includes(searchQuery);
      return matchName || matchPhone || matchEmail || matchAddress;
    })
    .sort((a, b) => {
      if (filters.sort === "newest") {
        return (
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime()
        );
      }
      if (filters.sort === "orders_desc") {
        return (b.sales_orders?.length ?? 0) - (a.sales_orders?.length ?? 0);
      }
      return a.full_name.localeCompare(b.full_name);
    });

  const totalCount = filteredCustomers.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(filters.page, totalPages);
  const paginatedCustomers = filteredCustomers.slice(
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
                All customers
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-indigo-600">
                <span className="size-1.5 rounded-full bg-indigo-600" />
                {totalCount.toLocaleString("en-EG")}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Your customer directory
            </p>
          </div>

          <Select
            value={filters.sort}
            onValueChange={(value) =>
              onUpdateFilters({
                sort: (value as CustomerSortOption) ?? "name_asc",
                page: 1,
              })
            }
          >
            <SelectTrigger className="h-9 min-w-36 rounded-lg border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
              <SelectValue>
                {(val: string | null) =>
                  val
                    ? (SORT_LABELS[val as CustomerSortOption] ?? "Sort name ↑")
                    : "Sort name ↑"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="name_asc">Sort name ↑</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="orders_desc">Most orders</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isError ? (
          <div className="px-6 py-12 text-center text-sm font-medium text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load customers."}
          </div>
        ) : (
          <Table className="w-full table-fixed">
            <TableHeader>
              <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                <TableHead className="w-[20%] px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Name
                </TableHead>
                <TableHead className="w-[16%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Phone
                </TableHead>
                <TableHead className="w-[22%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Email
                </TableHead>
                <TableHead className="w-[20%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Address
                </TableHead>
                <TableHead className="w-[12%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </TableHead>
                <TableHead className="w-[10%] px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isPending ? (
                <CustomersTableSkeleton />
              ) : paginatedCustomers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="px-6 py-14 text-center text-sm text-slate-500"
                  >
                    No customers found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedCustomers.map((customer) => (
                  <CustomersTableRow
                    key={customer.id}
                    customer={customer}
                    onView={setViewingCustomer}
                    onEdit={setEditingCustomer}
                    onDelete={setDeletingCustomer}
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

      <CustomerDetailsModal
        customer={viewingCustomer}
        onClose={() => setViewingCustomer(null)}
      />

      <Modal
        open={Boolean(editingCustomer)}
        onOpenChange={(open) => !open && setEditingCustomer(null)}
        disablePointerDismissal
      >
        <Modal.Content className="sm:max-w-xl">
          <Modal.Header>
            <Modal.Title>Edit customer</Modal.Title>
            <Modal.Description>
              Update customer contact details and status.
            </Modal.Description>
          </Modal.Header>

          {editingCustomer && (
            <CustomerForm
              key={editingCustomer.id}
              customer={editingCustomer}
              onSuccess={() => setEditingCustomer(null)}
            />
          )}
        </Modal.Content>
      </Modal>

      <DeleteCustomerModal
        customer={deletingCustomer}
        onClose={() => setDeletingCustomer(null)}
      />
    </>
  );
}

export default CustomersTable;
