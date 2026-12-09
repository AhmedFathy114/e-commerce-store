import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { useDeactivateCustomer } from "@/features/customers/query/useDeactivateCustomer";
import { useDeleteCustomer } from "@/features/customers/query/useDeleteCustomer";
import type { Customer } from "@/types/customers";

interface DeleteCustomerModalProps {
  customer: Customer | null;
  onClose: () => void;
}

function DeleteCustomerModal({ customer, onClose }: DeleteCustomerModalProps) {
  const { mutateAsync: removeCustomer, isPending: isDeleting } =
    useDeleteCustomer();
  const { mutateAsync: deactivate, isPending: isDeactivating } =
    useDeactivateCustomer();

  const isBusy = isDeleting || isDeactivating;
  const orderCount = customer?.sales_orders?.length ?? 0;
  const hasOrders = orderCount > 0;

  async function handleConfirm() {
    if (!customer) return;
    try {
      if (hasOrders) {
        await deactivate(customer.id);
      } else {
        await removeCustomer(customer.id);
      }
      onClose();
    } catch {
      return;
    }
  }

  return (
    <Modal open={Boolean(customer)} onOpenChange={(open) => !open && onClose()}>
      <Modal.Content className="sm:max-w-md">
        <Modal.Header>
          <Modal.Title>
            {hasOrders ? "Mark customer as inactive" : "Delete customer"}
          </Modal.Title>
          <Modal.Description>
            {hasOrders ? (
              <>
                <span className="font-semibold text-slate-900">
                  {customer?.full_name}
                </span>{" "}
                is linked to {orderCount}{" "}
                {orderCount === 1 ? "sales order" : "sales orders"} and cannot
                be deleted. Mark them as inactive instead?
              </>
            ) : (
              <>
                Are you sure you want to delete{" "}
                <span className="font-semibold text-slate-900">
                  {customer?.full_name}
                </span>
                ? This action cannot be undone.
              </>
            )}
          </Modal.Description>
        </Modal.Header>

        <Modal.Footer>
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
            Cancel
          </Modal.Close>
          <Button
            type="button"
            variant={hasOrders ? "default" : "destructive"}
            disabled={isBusy}
            onClick={handleConfirm}
            className={
              hasOrders
                ? "h-9 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                : "h-9 rounded-lg bg-red-600 text-white hover:bg-red-700"
            }
          >
            {isBusy
              ? "Processing..."
              : hasOrders
                ? "Mark as Inactive"
                : "Delete"}
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}

export default DeleteCustomerModal;
