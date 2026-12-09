import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";
import type { CategoryFilters } from "@/types/categories";

interface CategoriesFiltersProps {
  filters: CategoryFilters;
  onUpdateFilters: (patch: Partial<CategoryFilters>) => void;
  onResetFilters: () => void;
}

function CategoriesFilters({
  filters,
  onUpdateFilters,
  onResetFilters,
}: CategoriesFiltersProps) {
  const [search, setSearch] = useState(filters.search);
  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      onUpdateFilters({ search: debouncedSearch, page: 1 });
    }
  }, [debouncedSearch, filters.search, onUpdateFilters]);

  function handleReset() {
    setSearch("");
    onResetFilters();
  }

  return (
    <div className="flex items-center gap-3">
      <div className="relative w-full max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories..."
          className="h-10 rounded-lg border-slate-200 bg-white pl-9 text-sm shadow-2xs"
        />
      </div>

      {filters.search !== "" && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="h-10 gap-1.5 text-slate-600 hover:text-slate-900"
        >
          <X className="size-4" />
          <span>Reset</span>
        </Button>
      )}
    </div>
  );
}

export default CategoriesFilters;
