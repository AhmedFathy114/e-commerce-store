import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const currentPage = Math.min(Math.max(1, page), safeTotalPages);

  return (
    <div className="flex items-center justify-end gap-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="h-9 cursor-pointer border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ChevronLeft className="size-4" strokeWidth={2} />
        <span>Prev</span>
      </Button>

      <span className="min-w-14 text-center text-sm font-bold tabular-nums text-slate-900">
        {currentPage} / {safeTotalPages}
      </span>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage >= safeTotalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="h-9 cursor-pointer border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span>Next</span>
        <ChevronRight className="size-4" strokeWidth={2} />
      </Button>
    </div>
  );
}

export default Pagination;
