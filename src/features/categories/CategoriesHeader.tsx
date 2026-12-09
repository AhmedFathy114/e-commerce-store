import { useState } from "react";
import { Plus } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import CategoryForm from "@/features/categories/CategoryForm";

function CategoriesHeader() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Categories
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Organize your products into clear catalog categories.
        </p>
      </div>

      <Modal open={open} onOpenChange={setOpen} disablePointerDismissal>
        <Modal.Trigger
          render={
            <Button className="h-10 gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700" />
          }
        >
          <Plus className="size-4" />
          <span>Add category</span>
        </Modal.Trigger>

        <Modal.Content className="sm:max-w-md">
          <Modal.Header>
            <Modal.Title>Add new category</Modal.Title>
            <Modal.Description>
              Create a category to group related products together.
            </Modal.Description>
          </Modal.Header>

          <CategoryForm onSuccess={() => setOpen(false)} />
        </Modal.Content>
      </Modal>
    </div>
  );
}

export default CategoriesHeader;
