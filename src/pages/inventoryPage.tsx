import InventoryHeader from "@/features/inventory/InventoryHeader";
import InventoryStats from "@/features/inventory/InventoryStats";

function Inventory() {
  return (
    <section className="space-y-6 pb-8">
      <InventoryHeader />
      <InventoryStats />
    </section>
  );
}

export default Inventory;
