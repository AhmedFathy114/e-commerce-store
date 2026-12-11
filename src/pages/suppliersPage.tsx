import { useSearchParams } from "react-router";
import SuppliersFilters from "@/features/suppliers/SuppliersFilters";
import SuppliersHeader from "@/features/suppliers/SuppliersHeader";
import SuppliersTable from "@/features/suppliers/table/SuppliersTable";
import type { SupplierFilters, SupplierSortOption } from "@/types/suppliers";

function Suppliers() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: SupplierFilters = {
    search: searchParams.get("search") || "",
    sort: (searchParams.get("sort") as SupplierSortOption) || "name_asc",
    page: Number(searchParams.get("page")) || 1,
  };

  function updateFilters(patch: Partial<SupplierFilters>) {
    const next = new URLSearchParams(searchParams);
    const updated = { ...filters, ...patch };

    if (updated.search.trim()) next.set("search", updated.search);
    else next.delete("search");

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
      <SuppliersHeader />
      <SuppliersFilters
        filters={filters}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />
      <SuppliersTable filters={filters} onUpdateFilters={updateFilters} />
    </section>
  );
}

export default Suppliers;
