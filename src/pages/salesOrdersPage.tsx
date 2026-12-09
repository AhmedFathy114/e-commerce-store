import { useSearchParams } from "react-router";
import SalesOrdersFilters from "@/features/salesOrders/SalesOrdersFilters";
import SalesOrdersHeader from "@/features/salesOrders/SalesOrdersHeader";
import SalesOrdersTable from "@/features/salesOrders/table/SalesOrdersTable";
import type {
  SalesOrderFilters,
  SalesOrderSortOption,
  SalesOrderStatusFilter,
} from "@/types/salesOrders";

function SalesOrders() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: SalesOrderFilters = {
    search: searchParams.get("search") || "",
    status: (searchParams.get("status") as SalesOrderStatusFilter) || "all",
    from: searchParams.get("from") || "",
    to: searchParams.get("to") || "",
    sort: (searchParams.get("sort") as SalesOrderSortOption) || "newest",
    page: Number(searchParams.get("page")) || 1,
  };

  function updateFilters(patch: Partial<SalesOrderFilters>) {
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
      <SalesOrdersHeader />
      <SalesOrdersFilters
        filters={filters}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />
      <SalesOrdersTable filters={filters} onUpdateFilters={updateFilters} />
    </section>
  );
}

export default SalesOrders;
