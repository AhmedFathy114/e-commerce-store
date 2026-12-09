import { useState } from "react";
import { Plus } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import CreateSalesOrderForm from "@/features/salesOrders/form/CreateSalesOrderForm";

function SalesOrdersHeader() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Sales Orders
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your orders and keep sales moving.
        </p>
      </div>

      <Modal open={open} onOpenChange={setOpen} disablePointerDismissal>
        <Modal.Trigger
          render={
            <Button className="h-10 gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700" />
          }
        >
          <Plus className="size-4" />
          <span>New order</span>
        </Modal.Trigger>

        <Modal.Content className="max-h-[85vh] overflow-y-auto custom-scrollbar sm:max-w-2xl">
          <Modal.Header>
            <Modal.Title>Create sales order</Modal.Title>
            <Modal.Description>
              Select customer, order items, and discount to create a pending
              order.
            </Modal.Description>
          </Modal.Header>

          <CreateSalesOrderForm onSuccess={() => setOpen(false)} />
        </Modal.Content>
      </Modal>
    </div>
  );
}

export default SalesOrdersHeader;
