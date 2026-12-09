import { useState } from "react";
import { FolderTree, MoreVertical, Pencil, Trash2 } from "lucide-react";
import Modal from "@/components/shared/Modal";
import Pagination from "@/components/shared/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import CategoryForm from "@/features/categories/CategoryForm";
import DeleteCategoryModal from "@/features/categories/DeleteCategoryModal";
import { useCategories } from "@/features/categories/query/useCategories";
import type {
  Category,
  CategoryFilters,
  CategorySortOption,
} from "@/types/categories";

interface CategoriesTableProps {
  filters: CategoryFilters;
  onUpdateFilters: (patch: Partial<CategoryFilters>) => void;
}

const PAGE_SIZE = 10;

const SORT_LABELS: Record<CategorySortOption, string> = {
  name_asc: "Sort name ↑",
  newest: "Newest",
  products_desc: "Most products",
};

function CategoriesTable({ filters, onUpdateFilters }: CategoriesTableProps) {
  const { data: categories = [], isPending, isError, error } = useCategories();

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );

  const searchQuery = filters.search.trim().toLowerCase();

  const filteredCategories = categories
    .filter((category) => {
      if (!searchQuery) return true;
      const matchName = category.name.toLowerCase().includes(searchQuery);
      const matchSlug = category.slug.toLowerCase().includes(searchQuery);
      const matchDesc = (category.description ?? "")
        .toLowerCase()
        .includes(searchQuery);
      return matchName || matchSlug || matchDesc;
    })
    .sort((a, b) => {
      if (filters.sort === "newest") {
        return (
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime()
        );
      }
      if (filters.sort === "products_desc") {
        return (b.products?.length ?? 0) - (a.products?.length ?? 0);
      }
      return a.name.localeCompare(b.name);
    });

  const totalCount = filteredCategories.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(filters.page, totalPages);
  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-slate-900">
                All categories
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-indigo-600">
                <span className="size-1.5 rounded-full bg-indigo-600" />
                {totalCount}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Manage store categories and track linked products
            </p>
          </div>

          <Select
            value={filters.sort}
            onValueChange={(value) =>
              onUpdateFilters({
                sort: (value as CategorySortOption) ?? "name_asc",
                page: 1,
              })
            }
          >
            <SelectTrigger className="h-9 min-w-36 rounded-lg border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
              <SelectValue>
                {(val: string | null) =>
                  val
                    ? (SORT_LABELS[val as CategorySortOption] ?? "Sort name ↑")
                    : "Sort name ↑"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="name_asc">Sort name ↑</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="products_desc">Most products</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isError ? (
          <div className="px-6 py-12 text-center text-sm font-medium text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load categories."}
          </div>
        ) : (
          <Table className="w-full table-fixed">
            <TableHeader>
              <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                <TableHead className="w-[24%] px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Category
                </TableHead>
                <TableHead className="w-[14%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Slug
                </TableHead>
                <TableHead className="w-[28%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Description
                </TableHead>
                <TableHead className="w-[13%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Products
                </TableHead>
                <TableHead className="w-[11%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </TableHead>
                <TableHead className="w-[10%] px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isPending ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <TableRow key={index} className="border-slate-100">
                    <TableCell className="px-5 py-4">
                      <Skeleton className="h-9 w-36" />
                    </TableCell>
                    <TableCell className="px-3 py-4">
                      <Skeleton className="mx-auto h-5 w-16" />
                    </TableCell>
                    <TableCell className="px-3 py-4">
                      <Skeleton className="mx-auto h-4 w-40" />
                    </TableCell>
                    <TableCell className="px-3 py-4">
                      <Skeleton className="mx-auto h-6 w-20 rounded-full" />
                    </TableCell>
                    <TableCell className="px-3 py-4">
                      <Skeleton className="mx-auto h-6 w-16 rounded-full" />
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <Skeleton className="mx-auto size-7 rounded-md" />
                    </TableCell>
                  </TableRow>
                ))
              ) : paginatedCategories.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="px-6 py-14 text-center text-sm text-slate-500"
                  >
                    No categories found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedCategories.map((category) => {
                  const productCount = category.products?.length ?? 0;

                  return (
                    <TableRow
                      key={category.id}
                      className={`border-slate-100 hover:bg-slate-50/60 ${
                        category.is_active ? "" : "opacity-65"
                      }`}
                    >
                      <TableCell className="px-5 py-3.5 text-left">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <FolderTree className="size-4" strokeWidth={1.85} />
                          </div>
                          <span className="truncate font-semibold text-slate-900">
                            {category.name}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="truncate px-3 py-3.5 text-center">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          {category.slug}
                        </span>
                      </TableCell>

                      <TableCell className="truncate px-3 py-3.5 text-center text-slate-600">
                        {category.description || "—"}
                      </TableCell>

                      <TableCell className="px-3 py-3.5 text-center">
                        <Badge className="bg-indigo-50 px-2.5 py-1 text-indigo-700">
                          {productCount}{" "}
                          {productCount === 1 ? "product" : "products"}
                        </Badge>
                      </TableCell>

                      <TableCell className="px-3 py-3.5 text-center">
                        <Badge
                          className={
                            category.is_active
                              ? "bg-emerald-50 px-2.5 py-1 text-emerald-700"
                              : "bg-slate-100 px-2.5 py-1 text-slate-600"
                          }
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              category.is_active
                                ? "bg-emerald-500"
                                : "bg-slate-400"
                            }`}
                          />
                          {category.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>

                      <TableCell className="px-4 py-3.5 text-center">
                        <div className="flex justify-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label={`Actions for ${category.name}`}
                                  className="text-slate-500 hover:text-slate-900"
                                />
                              }
                            >
                              <MoreVertical className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-36">
                              <DropdownMenuItem
                                onClick={() => setEditingCategory(category)}
                              >
                                <Pencil className="size-4" />
                                <span>Edit</span>
                              </DropdownMenuItem>
                              {category.is_active && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() =>
                                      setDeletingCategory(category)
                                    }
                                  >
                                    <Trash2 className="size-4" />
                                    <span>Delete</span>
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}

        <div className="border-t border-slate-100 px-6 py-4">
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={(nextPage) => onUpdateFilters({ page: nextPage })}
          />
        </div>
      </div>

      <Modal
        open={Boolean(editingCategory)}
        onOpenChange={(open) => !open && setEditingCategory(null)}
        disablePointerDismissal
      >
        <Modal.Content className="sm:max-w-md">
          <Modal.Header>
            <Modal.Title>Edit category</Modal.Title>
            <Modal.Description>
              Update category details and status.
            </Modal.Description>
          </Modal.Header>

          {editingCategory && (
            <CategoryForm
              key={editingCategory.id}
              category={editingCategory}
              onSuccess={() => setEditingCategory(null)}
            />
          )}
        </Modal.Content>
      </Modal>

      <DeleteCategoryModal
        category={deletingCategory}
        onClose={() => setDeletingCategory(null)}
      />
    </>
  );
}

export default CategoriesTable;
