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
import { useCancelSalesOrder } from "@/features/salesOrders/query/useCancelSalesOrder";
import { useConfirmSalesOrder } from "@/features/salesOrders/query/useConfirmSalesOrder";
import { formatCurrency } from "@/lib/utils";
import type { SalesOrder, SalesOrderStatus } from "@/types/salesOrders";

interface SalesOrderDetailsModalProps {
  order: SalesOrder | null;
  onClose: () => void;
}

const STATUS_STYLES: Record<
  SalesOrderStatus,
  { label: string; badge: string; dot: string }
> = {
  pending: {
    label: "Pending",
    badge: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  confirmed: {
    label: "Confirmed",
    badge: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

const PAGE_SIZE = 8;

function SalesOrderDetailsModal({
  order,
  onClose,
}: SalesOrderDetailsModalProps) {
  const [page, setPage] = useState(1);
  const { mutateAsync: confirmOrder, isPending: isConfirming } =
    useConfirmSalesOrder();
  const { mutateAsync: cancelOrder, isPending: isCancelling } =
    useCancelSalesOrder();

  const isBusy = isConfirming || isCancelling;
  const orderItems = order?.sales_order_items ?? [];
  const totalPages = Math.max(1, Math.ceil(orderItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedItems = orderItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function handleOpenChange(open: boolean) {
    if (!open) {
      setPage(1);
      onClose();
    }
  }

  async function handleConfirm() {
    if (!order) return;
    try {
      await confirmOrder(order.id);
      onClose();
    } catch {
      return;
    }
  }

  async function handleCancel() {
    if (!order) return;
    try {
      await cancelOrder(order.id);
      onClose();
    } catch {
      return;
    }
  }

  const statusStyle = order ? STATUS_STYLES[order.status] : null;
  const formattedDate = order
    ? new Date(order.order_date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <Modal open={Boolean(order)} onOpenChange={handleOpenChange}>
      <Modal.Content className="flex max-h-[90vh] flex-col sm:max-w-2xl">
        <Modal.Header>
          <Modal.Title>
            {order ? `Sales order #${order.order_number}` : "Sales order"}
          </Modal.Title>
          <Modal.Description>
            Review order items, totals, and status.
          </Modal.Description>
        </Modal.Header>

        {order && statusStyle && (
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto pr-1 custom-scrollbar">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-base font-semibold text-slate-900">
                  {order.customers?.full_name || "Walk-in customer"}
                </p>
                <p className="mt-0.5 text-sm text-slate-500">{formattedDate}</p>
              </div>

              <Badge className={`px-2.5 py-1 ${statusStyle.badge}`}>
                <span className={`size-1.5 rounded-full ${statusStyle.dot}`} />
                {statusStyle.label}
              </Badge>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="max-h-56 overflow-y-auto custom-scrollbar">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/70">
                      <TableHead className="px-3 text-xs">Product</TableHead>
                      <TableHead className="px-3 text-center text-xs">
                        Quantity
                      </TableHead>
                      <TableHead className="px-3 text-center text-xs">
                        Unit price
                      </TableHead>
                      <TableHead className="px-3 text-right text-xs">
                        Subtotal
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedItems.map((item) => {
                      const variant = item.product_variants;
                      const lineTotal =
                        item.line_total ?? item.quantity * item.unit_price;

                      return (
                        <TableRow key={item.id}>
                          <TableCell className="px-3 py-3">
                            <p className="font-semibold text-slate-900">
                              {variant?.products?.name ?? "Unknown product"}
                            </p>
                            <p className="text-xs text-slate-500">
                              {variant
                                ? `${variant.color} / ${variant.size}`
                                : "—"}
                            </p>
                          </TableCell>
                          <TableCell className="px-3 py-3 text-center tabular-nums text-slate-700">
                            {item.quantity}
                          </TableCell>
                          <TableCell className="px-3 py-3 text-center tabular-nums text-slate-700">
                            {formatCurrency(item.unit_price)}
                          </TableCell>
                          <TableCell className="px-3 py-3 text-right font-medium tabular-nums text-slate-900">
                            {formatCurrency(lineTotal)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {totalPages > 1 && (
                <div className="border-t border-slate-100 px-4 py-3">
                  <Pagination
                    page={currentPage}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                </div>
              )}
            </div>

            <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatCurrency(order.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Discount</span>
                <span className="tabular-nums">
                  {formatCurrency(order.discount)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatCurrency(order.total_amount)}
                </span>
              </div>
            </div>

            {order.notes && (
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Notes
                </p>
                <p className="mt-1">{order.notes}</p>
              </div>
            )}
          </div>
        )}

        <Modal.Footer className="flex items-center justify-between gap-2 sm:justify-between">
          <div className="flex items-center gap-2">
            {order?.status === "pending" && (
              <>
                <Button
                  type="button"
                  disabled={isBusy}
                  onClick={handleConfirm}
                  className="h-9 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  {isConfirming ? "Confirming..." : "Confirm order"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={handleCancel}
                  className="h-9 rounded-lg border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  {isCancelling ? "Cancelling..." : "Cancel order"}
                </Button>
              </>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
              className="h-9 rounded-lg border-slate-200 text-slate-700"
            >
              Print / Save PDF
            </Button>
          </div>

          <Modal.Close
            render={
              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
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

export default SalesOrderDetailsModal;
