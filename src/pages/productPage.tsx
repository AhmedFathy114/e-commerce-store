import { useCallback } from "react";
import { useSearchParams } from "react-router";
import ProductsFilters from "@/features/products/ProductsFilters";
import ProductsHeader from "@/features/products/ProductsHeader";
import ProductsTable from "@/features/products/table/ProductsTable";
import type {
  ProductFilters,
  ProductSortOption,
  ProductStatusFilter,
} from "@/types/products";

const VALID_STATUSES: ProductStatusFilter[] = [
  "all",
  "in_stock",
  "low_stock",
  "out_of_stock",
];
const VALID_SORTS: ProductSortOption[] = ["name_asc", "newest", "price_asc"];

function parseFilters(searchParams: URLSearchParams): ProductFilters {
  const rawStatus = searchParams.get("status") as ProductStatusFilter | null;
  const rawSort = searchParams.get("sort") as ProductSortOption | null;
  const rawPage = Number(searchParams.get("page"));

  return {
    search: searchParams.get("search") ?? "",
    category: searchParams.get("category") ?? "all",
    status: rawStatus && VALID_STATUSES.includes(rawStatus) ? rawStatus : "all",
    sort: rawSort && VALID_SORTS.includes(rawSort) ? rawSort : "name_asc",
    page: Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1,
  };
}

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = parseFilters(searchParams);

  const updateFilters = useCallback(
    (patch: Partial<ProductFilters>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const merged = { ...parseFilters(prev), ...patch };

          if (merged.search.trim()) next.set("search", merged.search);
          else next.delete("search");

          if (merged.category && merged.category !== "all") {
            next.set("category", merged.category);
          } else {
            next.delete("category");
          }

          if (merged.status && merged.status !== "all") {
            next.set("status", merged.status);
          } else {
            next.delete("status");
          }

          if (merged.sort && merged.sort !== "name_asc") {
            next.set("sort", merged.sort);
          } else {
            next.delete("sort");
          }

          if (merged.page > 1) next.set("page", String(merged.page));
          else next.delete("page");

          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const resetFilters = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  return (
    <div className="space-y-6 pb-8">
      <ProductsHeader />
      <ProductsFilters
        filters={filters}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />
      <ProductsTable filters={filters} onUpdateFilters={updateFilters} />
    </div>
  );
}

export default Products;
