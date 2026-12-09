import { useSearchParams } from "react-router";
import CategoriesFilters from "@/features/categories/CategoriesFilters";
import CategoriesHeader from "@/features/categories/CategoriesHeader";
import CategoriesTable from "@/features/categories/table/CategoriesTable";
import type { CategoryFilters, CategorySortOption } from "@/types/categories";

function Categories() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: CategoryFilters = {
    search: searchParams.get("search") || "",
    sort: (searchParams.get("sort") as CategorySortOption) || "name_asc",
    page: Number(searchParams.get("page")) || 1,
  };

  function updateFilters(patch: Partial<CategoryFilters>) {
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
    <div className="space-y-6 pb-8">
      <CategoriesHeader />
      <CategoriesFilters
        filters={filters}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />
      <CategoriesTable filters={filters} onUpdateFilters={updateFilters} />
    </div>
  );
}

export default Categories;
