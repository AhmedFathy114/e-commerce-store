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
  SalesOrderFilters,
  SalesOrderStatusFilter,
} from "@/types/salesOrders";

interface SalesOrdersFiltersProps {
  filters: SalesOrderFilters;
  onUpdateFilters: (patch: Partial<SalesOrderFilters>) => void;
  onResetFilters: () => void;
}

const STATUS_LABELS: Record<SalesOrderStatusFilter, string> = {
  all: "All statuses",
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
};

function SalesOrdersFilters({
  filters,
  onUpdateFilters,
  onResetFilters,
}: SalesOrdersFiltersProps) {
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

  const hasActiveFilters =
    filters.search !== "" ||
    filters.status !== "all" ||
    filters.from !== "" ||
    filters.to !== "";

  function handleReset() {
    setSearchInput("");
    onResetFilters();
  }

  return (
    <div className="flex items-end gap-3">
      <div className="relative w-full max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search orders or customers..."
          className="h-10 rounded-lg border-slate-200 bg-white pl-9 text-sm shadow-2xs"
        />
      </div>

      <Select
        value={filters.status}
        onValueChange={(value) =>
          onUpdateFilters({
            status: (value as SalesOrderStatusFilter) ?? "all",
            page: 1,
          })
        }
      >
        <SelectTrigger className="h-10 min-w-40 rounded-lg border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-2xs">
          <SelectValue>
            {(val: string | null) =>
              val
                ? (STATUS_LABELS[val as SalesOrderStatusFilter] ??
                  "All statuses")
                : "All statuses"
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="confirmed">Confirmed</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>

      <div className="space-y-1">
        <label
          htmlFor="filter-from"
          className="block text-xs font-medium text-slate-500"
        >
          From
        </label>
        <Input
          id="filter-from"
          type="date"
          value={filters.from}
          onChange={(e) => onUpdateFilters({ from: e.target.value, page: 1 })}
          className="h-10 w-40 rounded-lg border-slate-200 bg-white text-sm shadow-2xs"
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor="filter-to"
          className="block text-xs font-medium text-slate-500"
        >
          To
        </label>
        <Input
          id="filter-to"
          type="date"
          value={filters.to}
          onChange={(e) => onUpdateFilters({ to: e.target.value, page: 1 })}
          className="h-10 w-40 rounded-lg border-slate-200 bg-white text-sm shadow-2xs"
        />
      </div>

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

export default SalesOrdersFilters;
