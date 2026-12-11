import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { useDeactivateSupplier } from "@/features/suppliers/query/useDeactivateSupplier";
import { useDeleteSupplier } from "@/features/suppliers/query/useDeleteSupplier";
import type { Supplier } from "@/types/suppliers";

interface DeleteSupplierModalProps {
  supplier: Supplier | null;
  onClose: () => void;
}

function DeleteSupplierModal({ supplier, onClose }: DeleteSupplierModalProps) {
  const { mutateAsync: removeSupplier, isPending: isDeleting } =
    useDeleteSupplier();
  const { mutateAsync: deactivate, isPending: isDeactivating } =
    useDeactivateSupplier();

  const isBusy = isDeleting || isDeactivating;
  const purchaseCount = supplier?.purchases?.length ?? 0;
  const hasPurchases = purchaseCount > 0;

  async function handleConfirm() {
    if (!supplier) return;
    try {
      if (hasPurchases) {
        await deactivate(supplier.id);
      } else {
        await removeSupplier(supplier.id);
      }
      onClose();
    } catch {
      return;
    }
  }

  return (
    <Modal open={Boolean(supplier)} onOpenChange={(open) => !open && onClose()}>
      <Modal.Content className="sm:max-w-md">
        <Modal.Header>
          <Modal.Title>
            {hasPurchases ? "Mark supplier as inactive" : "Delete supplier"}
          </Modal.Title>
          <Modal.Description>
            {hasPurchases ? (
              <>
                <span className="font-semibold text-slate-900">
                  {supplier?.name}
                </span>{" "}
                is linked to {purchaseCount}{" "}
                {purchaseCount === 1 ? "purchase" : "purchases"} and cannot be
                deleted. Mark them as inactive instead?
              </>
            ) : (
              <>
                Are you sure you want to delete{" "}
                <span className="font-semibold text-slate-900">
                  {supplier?.name}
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
            variant={hasPurchases ? "default" : "destructive"}
            disabled={isBusy}
            onClick={handleConfirm}
            className={
              hasPurchases
                ? "h-9 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                : "h-9 rounded-lg bg-red-600 text-white hover:bg-red-700"
            }
          >
            {isBusy
              ? "Processing..."
              : hasPurchases
                ? "Mark as Inactive"
                : "Delete"}
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}

export default DeleteSupplierModal;
