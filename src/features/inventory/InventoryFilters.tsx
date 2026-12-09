import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/useDebounce";
import type {
  InventoryFilters as InventoryFiltersState,
  InventoryStatusFilter,
} from "@/types/inventory";

interface InventoryFiltersProps {
  filters: InventoryFiltersState;
  onUpdateFilters: (patch: Partial<InventoryFiltersState>) => void;
  onResetFilters: () => void;
}

const STATUS_LABELS: Record<InventoryStatusFilter, string> = {
  all: "All statuses",
  in_stock: "In Stock",
  low_stock: "Low Stock",
  out_of_stock: "Out of Stock",
};

function InventoryFilters({
  filters,
  onUpdateFilters,
  onResetFilters,
}: InventoryFiltersProps) {
  const [searchInput, setSearchInput] = useState(filters.search);
  const [prevSearch, setPrevSearch] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 250);

  if (filters.search !== prevSearch) {
    setPrevSearch(filters.search);
    setSearchInput(filters.search);
  }

  useEffect(() => {
    if (debouncedSearch === searchInput && debouncedSearch !== filters.search) {
      onUpdateFilters({ search: debouncedSearch, page: 1 });
    }
  }, [debouncedSearch, searchInput, filters.search, onUpdateFilters]);

  const hasActiveFilters = filters.search !== "" || filters.status !== "all";

  function handleReset() {
    setSearchInput("");
    onResetFilters();
  }

  return (
    <div className="flex items-center gap-3">
      <div className="relative w-full max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search product or SKU..."
          className="h-10 rounded-lg border-slate-200 bg-white pl-9 text-sm shadow-2xs"
        />
      </div>

      <Select
        value={filters.status}
        onValueChange={(value) =>
          onUpdateFilters({
            status: (value as InventoryStatusFilter) ?? "all",
            page: 1,
          })
        }
      >
        <SelectTrigger className="h-10 min-w-36 rounded-lg border-slate-200 bg-white px-3 text-sm text-slate-700">
          <SelectValue>
            {(val: string | null) =>
              val
                ? (STATUS_LABELS[val as InventoryStatusFilter] ??
                  "All statuses")
                : "All statuses"
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="in_stock">In Stock</SelectItem>
          <SelectItem value="low_stock">Low Stock</SelectItem>
          <SelectItem value="out_of_stock">Out of Stock</SelectItem>
        </SelectContent>
      </Select>

      {hasActiveFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="h-10 cursor-pointer gap-1.5 text-slate-600 hover:text-slate-900"
        >
          <X className="size-4" />
          <span>Reset</span>
        </Button>
      )}
    </div>
  );
}

export default InventoryFilters;
