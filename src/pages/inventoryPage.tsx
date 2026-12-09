import { useSearchParams } from "react-router";
import InventoryFilters from "@/features/inventory/InventoryFilters";
import InventoryHeader from "@/features/inventory/InventoryHeader";
import InventoryStats from "@/features/inventory/InventoryStats";
import InventoryTable from "@/features/inventory/table/InventoryTable";
import type {
  InventoryFilters as InventoryFiltersState,
  InventorySortOption,
  InventoryStatusFilter,
} from "@/types/inventory";

function Inventory() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: InventoryFiltersState = {
    search: searchParams.get("search") || "",
    status: (searchParams.get("status") as InventoryStatusFilter) || "all",
    sort: (searchParams.get("sort") as InventorySortOption) || "name_asc",
    page: Number(searchParams.get("page")) || 1,
  };

  function updateFilters(patch: Partial<InventoryFiltersState>) {
    const next = new URLSearchParams(searchParams);
    const updated = { ...filters, ...patch };

    if (updated.search.trim()) next.set("search", updated.search);
    else next.delete("search");

    if (updated.status !== "all") next.set("status", updated.status);
    else next.delete("status");

    if (updated.sort !== "name_asc") next.set("sort", updated.sort);
    else next.delete("sort");

    if (updated.page > 1) next.set("page", String(updated.page));
    else next.delete("page");

    setSearchParams(next, { replace: true });
  }

  function resetFilters() {
    setSearchParams({}, { replace: true });
  }

  return (
    <section className="space-y-6 pb-8">
      <InventoryHeader />
      <InventoryStats />
      <InventoryFilters
        filters={filters}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />
      <InventoryTable filters={filters} onUpdateFilters={updateFilters} />
    </section>
  );
}

export default Inventory;
