import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { useDeactivateCategory } from "@/features/categories/query/useDeactivateCategory";
import { useDeleteCategory } from "@/features/categories/query/useDeleteCategory";
import type { Category } from "@/types/categories";

interface DeleteCategoryModalProps {
  category: Category | null;
  onClose: () => void;
}

function DeleteCategoryModal({ category, onClose }: DeleteCategoryModalProps) {
  const { mutateAsync: removeCategory, isPending } = useDeleteCategory();
  const { mutateAsync: archiveCategory, isPending: isDeactivating } =
    useDeactivateCategory();

  if (!category) return null;

  const productCount = category.products?.length ?? 0;
  const hasProducts = productCount > 0;

  async function handleDelete() {
    if (!category) return;
    await removeCategory(category.id);
    onClose();
  }

  async function handleDeactivate() {
    if (!category) return;
    await archiveCategory(category.id);
    onClose();
  }

  return (
    <Modal open={Boolean(category)} onOpenChange={(open) => !open && onClose()}>
      <Modal.Content className="sm:max-w-md">
        <Modal.Header>
          <Modal.Title>Delete category</Modal.Title>
          <Modal.Description>
            {hasProducts
              ? `${category.name} has ${productCount} products linked to it and cannot be deleted. You can mark it as Inactive instead.`
              : `Are you sure you want to delete ${category.name}?`}
          </Modal.Description>
        </Modal.Header>

        <Modal.Footer>
          <Modal.Close render={<Button type="button" variant="outline" />}>
            Cancel
          </Modal.Close>
          {hasProducts ? (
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

export default DeleteCategoryModal;
