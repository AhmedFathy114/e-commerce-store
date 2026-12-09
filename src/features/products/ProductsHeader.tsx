import { useState } from "react";
import { Plus } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import ProductForm from "@/features/products/form/ProductForm";

function ProductsHeader() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Products
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your product catalog and variants.
        </p>
      </div>

      <Modal open={open} onOpenChange={setOpen} disablePointerDismissal>
        <Modal.Trigger
          render={
            <Button className="h-10 cursor-pointer gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700" />
          }
        >
          <Plus className="size-4" />
          <span>Add product</span>
        </Modal.Trigger>

        <Modal.Content className="max-h-[85vh] overflow-y-auto custom-scrollbar sm:max-w-2xl">
          <Modal.Header>
            <Modal.Title>Add new product</Modal.Title>
            <Modal.Description>
              Create a product and configure its variants.
            </Modal.Description>
          </Modal.Header>

          <ProductForm onSuccess={() => setOpen(false)} />
        </Modal.Content>
      </Modal>
    </div>
  );
}

export default ProductsHeader;
