import { useState } from "react";
import Modal from "@/components/shared/Modal";
import Pagination from "@/components/shared/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import type { Supplier } from "@/types/suppliers";

interface SupplierDetailsModalProps {
  supplier: Supplier | null;
  onClose: () => void;
}

const PAGE_SIZE = 5;

function SupplierDetailsModal({
  supplier,
  onClose,
}: SupplierDetailsModalProps) {
  const [page, setPage] = useState(1);

  const purchases = supplier?.purchases ?? [];
  const totalPurchased = purchases
    .filter((p) => p.status === "received")
    .reduce((sum, p) => sum + Number(p.total_amount ?? 0), 0);

  const totalPages = Math.max(1, Math.ceil(purchases.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedPurchases = purchases.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function handleOpenChange(open: boolean) {
    if (!open) {
      setPage(1);
      onClose();
    }
  }

  return (
    <Modal open={Boolean(supplier)} onOpenChange={handleOpenChange}>
      <Modal.Content className="flex max-h-[90vh] flex-col sm:max-w-2xl">
        <Modal.Header>
          <div className="flex items-center gap-2.5">
            <Modal.Title>{supplier?.name ?? "Supplier"}</Modal.Title>
            {supplier && (
              <Badge
                className={
                  supplier.is_active
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }
              >
                {supplier.is_active ? "Active" : "Inactive"}
              </Badge>
            )}
          </div>
          <Modal.Description>
            Supplier contact details and purchase history.
          </Modal.Description>
        </Modal.Header>

        {supplier && (
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1 custom-scrollbar">
            <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm">
              <div>
                <p className="text-xs font-medium text-slate-400">Company</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {supplier.company_name || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Phone</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {supplier.phone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Email</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {supplier.email || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Address</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {supplier.address || "—"}
                </p>
              </div>
              <div className="col-span-2 border-t border-slate-200 pt-3">
                <p className="text-xs font-medium text-slate-400">
                  Total received purchases
                </p>
                <p className="mt-0.5 font-semibold tabular-nums text-slate-900">
                  {formatCurrency(totalPurchased)}
                </p>
              </div>
            </div>

            {supplier.notes && (
              <div className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Notes
                </p>
                <p className="mt-1">{supplier.notes}</p>
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Purchases ({purchases.length})
              </h3>
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="max-h-56 overflow-y-auto custom-scrollbar">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/70">
                        <TableHead className="px-3 text-xs">
                          Purchase ID
                        </TableHead>
                        <TableHead className="px-3 text-center text-xs">
                          Date
                        </TableHead>
                        <TableHead className="px-3 text-center text-xs">
                          Status
                        </TableHead>
                        <TableHead className="px-3 text-right text-xs">
                          Total
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedPurchases.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={4}
                            className="px-3 py-8 text-center text-sm text-slate-500"
                          >
                            No purchases yet.
                          </TableCell>
                        </TableRow>
                      ) : (
                        paginatedPurchases.map((purchase) => (
                          <TableRow key={purchase.id}>
                            <TableCell className="px-3 py-2.5 font-semibold text-slate-900">
                              #{purchase.purchase_number}
                            </TableCell>
                            <TableCell className="px-3 py-2.5 text-center text-xs text-slate-500">
                              {new Date(
                                purchase.purchase_date,
                              ).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </TableCell>
                            <TableCell className="px-3 py-2.5 text-center">
                              <Badge
                                className={
                                  purchase.status === "received"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : purchase.status === "cancelled"
                                      ? "bg-red-50 text-red-700"
                                      : "bg-amber-50 text-amber-700"
                                }
                              >
                                {purchase.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                              {formatCurrency(purchase.total_amount)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {totalPages > 1 && (
                  <div className="shrink-0 border-t border-slate-100 px-4 py-3">
                    <Pagination
                      page={currentPage}
                      totalPages={totalPages}
                      onPageChange={setPage}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <Modal.Footer>
          <Modal.Close
            render={
              <Button
                type="button"
                variant="outline"
                className="h-9 rounded-lg"
              />
            }
          >
            Close
          </Modal.Close>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}

export default SupplierDetailsModal;
