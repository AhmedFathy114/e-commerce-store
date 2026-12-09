import { useState } from "react";
import { Plus } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import CustomerForm from "@/features/customers/CustomerForm";

function CustomersHeader() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Customers
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Build stronger relationships with your customers.
        </p>
      </div>

      <Modal open={open} onOpenChange={setOpen} disablePointerDismissal>
        <Modal.Trigger
          render={
            <Button className="h-10 gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700" />
          }
        >
          <Plus className="size-4" />
          <span>Add customer</span>
        </Modal.Trigger>

        <Modal.Content className="sm:max-w-xl">
          <Modal.Header>
            <Modal.Title>Add customer</Modal.Title>
            <Modal.Description>
              Create a new customer record for sales orders.
            </Modal.Description>
          </Modal.Header>

          <CustomerForm onSuccess={() => setOpen(false)} />
        </Modal.Content>
      </Modal>
    </div>
  );
}

export default CustomersHeader;
