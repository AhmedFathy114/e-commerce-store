import { useState } from "react";
import Modal from "@/components/shared/Modal";
import Pagination from "@/components/shared/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStockMovements } from "@/features/inventory/query/useStockMovements";

interface MovementHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PAGE_SIZE = 8;

function MovementHistoryModal({
  open,
  onOpenChange,
}: MovementHistoryModalProps) {
  const [page, setPage] = useState(1);

  const {
    data: movements = [],
    isPending,
    isError,
    error,
  } = useStockMovements(open);

  const totalPages = Math.max(1, Math.ceil(movements.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedMovements = movements.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setPage(1);
    }
    onOpenChange(nextOpen);
  }

  return (
    <Modal open={open} onOpenChange={handleOpenChange}>
      <Modal.Content className="flex max-h-[85vh] flex-col sm:max-w-4xl">
        <Modal.Header>
          <Modal.Title>Movement history</Modal.Title>
          <Modal.Description>
            Recent stock IN and OUT movements across all variants.
          </Modal.Description>
        </Modal.Header>

        {isError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center text-sm font-medium text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load movement history."}
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200">
            <div className="min-h-0 flex-1 overflow-y-auto custom-scrollbar">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/70">
                    <TableHead className="px-3 text-xs">Date</TableHead>
                    <TableHead className="px-3 text-xs">
                      Product / Variant
                    </TableHead>
                    <TableHead className="px-3 text-center text-xs">
                      Type
                    </TableHead>
                    <TableHead className="px-3 text-center text-xs">
                      Qty
                    </TableHead>
                    <TableHead className="px-3 text-xs">Reason</TableHead>
                    <TableHead className="px-3 text-xs">By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isPending ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <TableRow key={index}>
                        <TableCell className="px-3 py-3">
                          <Skeleton className="h-4 w-24" />
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <Skeleton className="h-4 w-44" />
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <Skeleton className="mx-auto h-5 w-12 rounded-full" />
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <Skeleton className="mx-auto h-4 w-10" />
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <Skeleton className="h-4 w-28" />
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <Skeleton className="h-4 w-20" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : paginatedMovements.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="px-4 py-10 text-center text-sm text-slate-500"
                      >
                        No stock movements recorded yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedMovements.map((movement) => {
                      const isIn = movement.movement_type === "IN";
                      const variant = movement.product_variants;
                      const formattedDate = new Date(
                        movement.created_at,
                      ).toLocaleDateString("en-EG", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      });

                      return (
                        <TableRow key={movement.id}>
                          <TableCell className="whitespace-nowrap px-3 py-3 text-xs text-slate-500">
                            {formattedDate}
                          </TableCell>
                          <TableCell className="px-3 py-3">
                            <p className="font-medium text-slate-900">
                              {variant?.products?.name ?? "Unknown product"}
                            </p>
                            <p className="text-xs text-slate-500">
                              {variant
                                ? `${variant.sku} • ${variant.color} / ${variant.size}`
                                : "—"}
                            </p>
                          </TableCell>
                          <TableCell className="px-3 py-3 text-center">
                            <Badge
                              className={
                                isIn
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-red-50 text-red-700"
                              }
                            >
                              {movement.movement_type}
                            </Badge>
                          </TableCell>
                          <TableCell
                            className={`px-3 py-3 text-center font-semibold tabular-nums ${
                              isIn ? "text-emerald-600" : "text-red-600"
                            }`}
                          >
                            {isIn
                              ? `+${movement.quantity}`
                              : `-${movement.quantity}`}
                          </TableCell>
                          <TableCell className="px-3 py-3 text-sm text-slate-600">
                            <p>{movement.reason}</p>
                            {movement.notes && (
                              <p className="text-xs text-slate-400">
                                {movement.notes}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="whitespace-nowrap px-3 py-3 text-xs font-medium text-slate-600">
                            {movement.profiles?.full_name || "System"}
                          </TableCell>
                        </TableRow>
                      );
                    })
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

export default MovementHistoryModal;
