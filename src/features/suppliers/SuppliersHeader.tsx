import { useState } from "react";
import { Plus } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import SupplierForm from "@/features/suppliers/SupplierForm";

function SuppliersHeader() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Suppliers
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage the people who keep your store stocked.
        </p>
      </div>

      <Modal open={open} onOpenChange={setOpen} disablePointerDismissal>
        <Modal.Trigger
          render={
            <Button className="h-10 gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700" />
          }
        >
          <Plus className="size-4" />
          <span>Add supplier</span>
        </Modal.Trigger>

        <Modal.Content className="sm:max-w-xl">
          <Modal.Header>
            <Modal.Title>Add supplier</Modal.Title>
            <Modal.Description>
              Create a new supplier record for purchase orders.
            </Modal.Description>
          </Modal.Header>

          <SupplierForm onSuccess={() => setOpen(false)} />
        </Modal.Content>
      </Modal>
    </div>
  );
}

export default SuppliersHeader;
