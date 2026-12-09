import { useSearchParams } from "react-router";
import CustomersFilters from "@/features/customers/CustomersFilters";
import CustomersHeader from "@/features/customers/CustomersHeader";
import CustomersTable from "@/features/customers/table/CustomersTable";
import type { CustomerFilters, CustomerSortOption } from "@/types/customers";

function Customers() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: CustomerFilters = {
    search: searchParams.get("search") || "",
    sort: (searchParams.get("sort") as CustomerSortOption) || "name_asc",
    page: Number(searchParams.get("page")) || 1,
  };

  function updateFilters(patch: Partial<CustomerFilters>) {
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
      <CustomersHeader />
      <CustomersFilters
        filters={filters}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />
      <CustomersTable filters={filters} onUpdateFilters={updateFilters} />
    </section>
  );
}

export default Customers;
