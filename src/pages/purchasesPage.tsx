import { useSearchParams } from "react-router";
import PurchasesFilters from "@/features/purchases/PurchasesFilters";
import PurchasesHeader from "@/features/purchases/PurchasesHeader";
import PurchasesTable from "@/features/purchases/table/PurchasesTable";
import type {
  PurchaseFilters,
  PurchaseSortOption,
  PurchaseStatusFilter,
} from "@/types/purchases";

function Purchases() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: PurchaseFilters = {
    search: searchParams.get("search") || "",
    status: (searchParams.get("status") as PurchaseStatusFilter) || "all",
    from: searchParams.get("from") || "",
    to: searchParams.get("to") || "",
    sort: (searchParams.get("sort") as PurchaseSortOption) || "newest",
    page: Number(searchParams.get("page")) || 1,
  };

  function updateFilters(patch: Partial<PurchaseFilters>) {
    const next = new URLSearchParams(searchParams);
    const updated = { ...filters, ...patch };

    if (updated.search.trim()) next.set("search", updated.search);
    else next.delete("search");

    if (updated.status !== "all") next.set("status", updated.status);
    else next.delete("status");

    if (updated.from) next.set("from", updated.from);
    else next.delete("from");

    if (updated.to) next.set("to", updated.to);
    else next.delete("to");

    if (updated.sort !== "newest") next.set("sort", updated.sort);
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
      <PurchasesHeader />
      <PurchasesFilters
        filters={filters}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />
      <PurchasesTable filters={filters} onUpdateFilters={updateFilters} />
    </section>
  );
}

export default Purchases;
