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
import DeleteSupplierModal from "@/features/suppliers/DeleteSupplierModal";
import { useSuppliers } from "@/features/suppliers/query/useSuppliers";
import SupplierDetailsModal from "@/features/suppliers/SupplierDetailsModal";
import SupplierForm from "@/features/suppliers/SupplierForm";
import SuppliersTableRow from "@/features/suppliers/table/SuppliersTableRow";
import SuppliersTableSkeleton from "@/features/suppliers/table/SuppliersTableSkeleton";
import type {
  Supplier,
  SupplierFilters,
  SupplierSortOption,
} from "@/types/suppliers";

interface SuppliersTableProps {
  filters: SupplierFilters;
  onUpdateFilters: (patch: Partial<SupplierFilters>) => void;
}

const PAGE_SIZE = 10;

const SORT_LABELS: Record<SupplierSortOption, string> = {
  name_asc: "Sort name ↑",
  newest: "Newest",
  purchases_desc: "Most purchases",
};

function SuppliersTable({ filters, onUpdateFilters }: SuppliersTableProps) {
  const { data: suppliers = [], isPending, isError, error } = useSuppliers();

  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deletingSupplier, setDeletingSupplier] = useState<Supplier | null>(
    null,
  );

  const searchQuery = filters.search.trim().toLowerCase();

  const filteredSuppliers = suppliers
    .filter((supplier) => {
      if (!searchQuery) return true;
      const matchName = supplier.name.toLowerCase().includes(searchQuery);
      const matchCompany = (supplier.company_name ?? "")
        .toLowerCase()
        .includes(searchQuery);
      const matchPhone = (supplier.phone ?? "")
        .toLowerCase()
        .includes(searchQuery);
      const matchEmail = (supplier.email ?? "")
        .toLowerCase()
        .includes(searchQuery);
      const matchAddress = (supplier.address ?? "")
        .toLowerCase()
        .includes(searchQuery);
      return (
        matchName || matchCompany || matchPhone || matchEmail || matchAddress
      );
    })
    .sort((a, b) => {
      if (filters.sort === "newest") {
        return (
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime()
        );
      }
      if (filters.sort === "purchases_desc") {
        return (b.purchases?.length ?? 0) - (a.purchases?.length ?? 0);
      }
      return a.name.localeCompare(b.name);
    });

  const totalCount = filteredSuppliers.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(filters.page, totalPages);
  const paginatedSuppliers = filteredSuppliers.slice(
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
                All suppliers
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-indigo-600">
                <span className="size-1.5 rounded-full bg-indigo-600" />
                {totalCount.toLocaleString("en-EG")}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Your supplier directory
            </p>
          </div>

          <Select
            value={filters.sort}
            onValueChange={(value) =>
              onUpdateFilters({
                sort: (value as SupplierSortOption) ?? "name_asc",
                page: 1,
              })
            }
          >
            <SelectTrigger className="h-9 min-w-36 rounded-lg border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
              <SelectValue>
                {(val: string | null) =>
                  val
                    ? (SORT_LABELS[val as SupplierSortOption] ?? "Sort name ↑")
                    : "Sort name ↑"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="name_asc">Sort name ↑</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="purchases_desc">Most purchases</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isError ? (
          <div className="px-6 py-12 text-center text-sm font-medium text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load suppliers."}
          </div>
        ) : (
          <Table className="w-full table-fixed">
            <TableHeader>
              <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                <TableHead className="w-[17%] px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Name
                </TableHead>
                <TableHead className="w-[16%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Company
                </TableHead>
                <TableHead className="w-[14%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Phone
                </TableHead>
                <TableHead className="w-[18%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Email
                </TableHead>
                <TableHead className="w-[15%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Address
                </TableHead>
                <TableHead className="w-[11%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </TableHead>
                <TableHead className="w-[9%] px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isPending ? (
                <SuppliersTableSkeleton />
              ) : paginatedSuppliers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="px-6 py-14 text-center text-sm text-slate-500"
                  >
                    No suppliers found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedSuppliers.map((supplier) => (
                  <SuppliersTableRow
                    key={supplier.id}
                    supplier={supplier}
                    onView={setViewingSupplier}
                    onEdit={setEditingSupplier}
                    onDelete={setDeletingSupplier}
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

      <SupplierDetailsModal
        supplier={viewingSupplier}
        onClose={() => setViewingSupplier(null)}
      />

      <Modal
        open={Boolean(editingSupplier)}
        onOpenChange={(open) => !open && setEditingSupplier(null)}
        disablePointerDismissal
      >
        <Modal.Content className="sm:max-w-xl">
          <Modal.Header>
            <Modal.Title>Edit supplier</Modal.Title>
            <Modal.Description>
              Update supplier details and status.
            </Modal.Description>
          </Modal.Header>

          {editingSupplier && (
            <SupplierForm
              key={editingSupplier.id}
              supplier={editingSupplier}
              onSuccess={() => setEditingSupplier(null)}
            />
          )}
        </Modal.Content>
      </Modal>

      <DeleteSupplierModal
        supplier={deletingSupplier}
        onClose={() => setDeletingSupplier(null)}
      />
    </>
  );
}

export default SuppliersTable;
