import { useState } from "react";
import { Plus } from "lucide-react";
import Modal from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import AdjustStockForm from "@/features/inventory/AdjustStockForm";
import MovementHistoryModal from "@/features/inventory/MovementHistoryModal";

function InventoryHeader() {
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between gap-4 pt-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Inventory
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Keep track of every item, in every variant.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setHistoryOpen(true)}
            className="h-10 rounded-lg border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Movement history
          </Button>

          <Modal
            open={adjustOpen}
            onOpenChange={setAdjustOpen}
            disablePointerDismissal
          >
            <Modal.Trigger
              render={
                <Button className="h-10 gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700" />
              }
            >
              <Plus className="size-4" />
              <span>Adjust stock</span>
            </Modal.Trigger>

            <Modal.Content className="sm:max-w-lg">
              <Modal.Header>
                <Modal.Title>Adjust stock</Modal.Title>
                <Modal.Description>
                  Record a manual stock IN or OUT movement for a product
                  variant.
                </Modal.Description>
              </Modal.Header>

              <AdjustStockForm onSuccess={() => setAdjustOpen(false)} />
            </Modal.Content>
          </Modal>
        </div>
      </div>

      <MovementHistoryModal open={historyOpen} onOpenChange={setHistoryOpen} />
    </>
  );
}

export default InventoryHeader;
