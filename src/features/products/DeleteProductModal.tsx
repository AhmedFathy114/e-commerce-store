import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { useDeactivateProduct } from "@/features/products/query/useDeactivateProduct";
import { useDeleteProduct } from "@/features/products/query/useDeleteProduct";
import type { Product } from "@/types/products";

interface DeleteProductModalProps {
  product: Product | null;
  onClose: () => void;
}

function DeleteProductModal({ product, onClose }: DeleteProductModalProps) {
  const {
    mutateAsync: removeProduct,
    isPending,
    error,
    reset,
  } = useDeleteProduct();
  const { mutateAsync: archiveProduct, isPending: isDeactivating } =
    useDeactivateProduct();

  if (!product) return null;

  const hasHistory = product.product_variants.some((v) => v.inventory !== null);

  function handleClose() {
    reset();
    onClose();
  }

  async function handleDelete() {
    if (!product) return;
    try {
      await removeProduct({
        id: product.id,
        imagePath: product.main_image_path,
      });
      handleClose();
    } catch {
      return;
    }
  }

  async function handleDeactivate() {
    if (!product) return;
    try {
      await archiveProduct(product.id);
      handleClose();
    } catch {
      return;
    }
  }

  return (
    <Modal
      open={Boolean(product)}
      onOpenChange={(open) => !open && handleClose()}
    >
      <Modal.Content className="sm:max-w-md">
        <Modal.Header>
          <Modal.Title>Delete product</Modal.Title>
          <Modal.Description>
            {hasHistory ? (
              <>
                <span className="font-semibold text-slate-900">
                  {product.name}
                </span>{" "}
                has stock history linked to it and cannot be deleted. You can
                mark it as Inactive instead.
              </>
            ) : (
              <>
                Are you sure you want to delete{" "}
                <span className="font-semibold text-slate-900">
                  {product.name}
                </span>
                ?
              </>
            )}
          </Modal.Description>
        </Modal.Header>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error instanceof Error ? error.message : "Failed to delete."}
          </p>
        )}

        <Modal.Footer>
          <Modal.Close render={<Button type="button" variant="outline" />}>
            Cancel
          </Modal.Close>
          {(hasHistory || error) && product.is_active ? (
            <Button
              type="button"
              disabled={isDeactivating}
              onClick={handleDeactivate}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {isDeactivating ? "Updating..." : "Mark as Inactive"}
            </Button>
          ) : (
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {isPending ? "Deleting..." : "Delete"}
            </Button>
          )}
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}

export default DeleteProductModal;
