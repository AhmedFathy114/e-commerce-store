import { Skeleton } from "@/components/ui/skeleton";
import { useInventory } from "@/features/inventory/query/useInventory";
import { formatCurrency } from "@/lib/utils";

function InventoryStats() {
  const { data: items = [], isPending, isError, error } = useInventory();

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-sm font-medium text-red-600">
        {error instanceof Error
          ? error.message
          : "Failed to load inventory summary."}
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-slate-200 bg-white px-6 py-5"
          >
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="mt-3 h-7 w-28" />
            <Skeleton className="mt-2.5 h-3 w-28" />
          </div>
        ))}
      </div>
    );
  }

  let totalUnits = 0;
  let inventoryValue = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;

  for (const item of items) {
    const inv = Array.isArray(item.inventory)
      ? item.inventory[0]
      : item.inventory;
    const quantity = inv?.quantity ?? 0;
    const threshold = inv?.low_stock_threshold ?? 5;

    totalUnits += quantity;
    inventoryValue += quantity * Number(item.cost_price ?? 0);

    const isItemActive = item.is_active && item.products?.is_active !== false;
    if (!isItemActive) continue;

    if (quantity === 0) {
      outOfStockCount += 1;
    } else if (quantity <= threshold) {
      lowStockCount += 1;
    }
  }

  const cards = [
    {
      label: "Stock on hand",
      value: `${totalUnits.toLocaleString("en-EG")} units`,
      subtext: "Across all products",
    },
    {
      label: "Inventory value",
      value: formatCurrency(inventoryValue),
      subtext: "Across all products",
    },
    {
      label: "Low stock",
      value: `${lowStockCount} ${lowStockCount === 1 ? "variant" : "variants"}`,
      subtext: "Across all products",
    },
    {
      label: "Out of stock",
      value: `${outOfStockCount} ${outOfStockCount === 1 ? "variant" : "variants"}`,
      subtext: "Across all products",
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <p className="text-xs font-medium text-slate-500">{card.label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-slate-900">
            {card.value}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">{card.subtext}</p>
        </div>
      ))}
    </div>
  );
}

export default InventoryStats;
