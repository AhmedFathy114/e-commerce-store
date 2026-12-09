import { useState } from "react";
import { Eye, MoreVertical, Package, Pencil, Trash2 } from "lucide-react";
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
import DeleteProductModal from "@/features/products/DeleteProductModal";
import ProductDetailsModal from "@/features/products/ProductDetailsModal";
import ProductForm from "@/features/products/ProductForm";
import { useProducts } from "@/features/products/query/useProducts";
import { formatCurrency } from "@/lib/utils";
import type {
  Product,
  ProductFilters,
  ProductSortOption,
  StockStatus,
} from "@/types/products";

interface ProductsTableProps {
  filters: ProductFilters;
  onUpdateFilters: (patch: Partial<ProductFilters>) => void;
}

const PAGE_SIZE = 10;

const SORT_LABELS: Record<ProductSortOption, string> = {
  name_asc: "Sort name ↑",
  newest: "Newest",
  price_asc: "Price: Low to High",
};

const STATUS_STYLE: Record<
  StockStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  in_stock: {
    label: "In Stock",
    badgeClass: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  low_stock: {
    label: "Low Stock",
    badgeClass: "bg-amber-50 text-amber-700",
    dotClass: "bg-amber-500",
  },
  out_of_stock: {
    label: "Out of Stock",
    badgeClass: "bg-red-50 text-red-700",
    dotClass: "bg-red-500",
  },
};

function getStockStatus(product: Product): StockStatus {
  const activeVariants = product.product_variants.filter((v) => v.is_active);
  const targetVariants =
    activeVariants.length > 0 ? activeVariants : product.product_variants;

  const total = targetVariants.reduce(
    (sum, v) => sum + (v.inventory?.quantity ?? 0),
    0,
  );
  if (total <= 0) return "out_of_stock";

  const isLow = targetVariants.some(
    (v) =>
      (v.inventory?.quantity ?? 0) <= (v.inventory?.low_stock_threshold ?? 5),
  );
  return isLow ? "low_stock" : "in_stock";
}

function ProductsTable({ filters, onUpdateFilters }: ProductsTableProps) {
  const { data: products = [], isPending, isError, error } = useProducts();

  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const searchQuery = filters.search.trim().toLowerCase();

  const filteredProducts = products
    .filter((product) => {
      if (
        filters.category !== "all" &&
        product.category_id !== filters.category
      ) {
        return false;
      }

      if (
        filters.status !== "all" &&
        getStockStatus(product) !== filters.status
      ) {
        return false;
      }

      if (searchQuery) {
        const matchName = product.name.toLowerCase().includes(searchQuery);
        const matchProductSku = (product.sku ?? "")
          .toLowerCase()
          .includes(searchQuery);
        const matchVariantSku = product.product_variants.some((v) =>
          v.sku.toLowerCase().includes(searchQuery),
        );
        if (!matchName && !matchProductSku && !matchVariantSku) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (filters.sort === "newest") {
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
      if (filters.sort === "price_asc") {
        const priceA = a.product_variants[0]?.selling_price ?? 0;
        const priceB = b.product_variants[0]?.selling_price ?? 0;
        return priceA - priceB;
      }
      return a.name.localeCompare(b.name);
    });

  const totalCount = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(filters.page, totalPages);
  const paginatedProducts = filteredProducts.slice(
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
                All products
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-indigo-600">
                <span className="size-1.5 rounded-full bg-indigo-600" />
                {totalCount}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              A complete view of your inventory catalog
            </p>
          </div>

          <Select
            value={filters.sort}
            onValueChange={(value) =>
              onUpdateFilters({
                sort: (value as ProductSortOption) ?? "name_asc",
                page: 1,
              })
            }
          >
            <SelectTrigger className="h-9 min-w-36 rounded-lg border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
              <SelectValue>
                {(val: string | null) =>
                  val
                    ? (SORT_LABELS[val as ProductSortOption] ?? "Sort name ↑")
                    : "Sort name ↑"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="name_asc">Sort name ↑</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isError ? (
          <div className="px-6 py-12 text-center text-sm font-medium text-red-600">
            {error instanceof Error ? error.message : "Failed to load products."}
          </div>
        ) : (
          <Table className="w-full table-fixed">
            <TableHeader>
              <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                <TableHead className="w-[23%] px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Product
                </TableHead>
                <TableHead className="w-[11%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  SKU
                </TableHead>
                <TableHead className="w-[14%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Category
                </TableHead>
                <TableHead className="w-[12%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Selling Price
                </TableHead>
                <TableHead className="w-[11%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Cost Price
                </TableHead>
                <TableHead className="w-[9%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Stock
                </TableHead>
                <TableHead className="w-[11%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </TableHead>
                <TableHead className="w-[9%] px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isPending ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index} className="border-slate-100">
                    <TableCell className="px-5 py-4">
                      <Skeleton className="h-10 w-40" />
                    </TableCell>
                    <TableCell className="px-2 py-4">
                      <Skeleton className="mx-auto h-4 w-16" />
                    </TableCell>
                    <TableCell className="px-2 py-4">
                      <Skeleton className="mx-auto h-4 w-20" />
                    </TableCell>
                    <TableCell className="px-2 py-4">
                      <Skeleton className="mx-auto h-4 w-16" />
                    </TableCell>
                    <TableCell className="px-2 py-4">
                      <Skeleton className="mx-auto h-4 w-16" />
                    </TableCell>
                    <TableCell className="px-2 py-4">
                      <Skeleton className="mx-auto h-4 w-12" />
                    </TableCell>
                    <TableCell className="px-2 py-4">
                      <Skeleton className="mx-auto h-6 w-20 rounded-full" />
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <Skeleton className="mx-auto size-7 rounded-md" />
                    </TableCell>
                  </TableRow>
                ))
              ) : paginatedProducts.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="px-6 py-14 text-center text-sm text-slate-500"
                  >
                    No products found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedProducts.map((product) => {
                  const firstVariant = product.product_variants[0];
                  const totalStock = product.product_variants.reduce(
                    (sum, v) => sum + (v.inventory?.quantity ?? 0),
                    0,
                  );
                  const statusStyle = STATUS_STYLE[getStockStatus(product)];
                  const variantCount = product.product_variants.length;

                  return (
                    <TableRow
                      key={product.id}
                      className={`border-slate-100 hover:bg-slate-50/60 ${
                        product.is_active ? "" : "opacity-65"
                      }`}
                    >
                      <TableCell className="px-5 py-3.5 text-left">
                        <div className="flex items-center gap-3 overflow-hidden">
                          {product.main_image_url ? (
                            <img
                              src={product.main_image_url}
                              alt={product.name}
                              className="size-10 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
                              <Package className="size-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate font-semibold text-slate-900">
                                {product.name}
                              </p>
                              {!product.is_active && (
                                <Badge className="bg-slate-100 px-1.5 py-0 text-[10px] text-slate-600">
                                  Inactive
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">
                              {variantCount}{" "}
                              {variantCount === 1 ? "variant" : "variants"}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="truncate px-2 py-3.5 text-center font-medium text-slate-600">
                        {product.sku ?? "—"}
                      </TableCell>

                      <TableCell className="truncate px-2 py-3.5 text-center text-slate-600">
                        {product.categories?.name ?? "Uncategorized"}
                      </TableCell>

                      <TableCell className="px-2 py-3.5 text-center font-medium tabular-nums text-slate-800">
                        {firstVariant
                          ? formatCurrency(firstVariant.selling_price)
                          : "—"}
                      </TableCell>

                      <TableCell className="px-2 py-3.5 text-center tabular-nums text-slate-600">
                        {firstVariant
                          ? formatCurrency(firstVariant.cost_price)
                          : "—"}
                      </TableCell>

                      <TableCell className="px-2 py-3.5 text-center tabular-nums text-slate-700">
                        {totalStock} {totalStock === 1 ? "unit" : "units"}
                      </TableCell>

                      <TableCell className="px-2 py-3.5 text-center">
                        <Badge className={`px-2.5 py-1 ${statusStyle.badgeClass}`}>
                          <span
                            className={`size-1.5 rounded-full ${statusStyle.dotClass}`}
                          />
                          {statusStyle.label}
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
                                  aria-label={`Actions for ${product.name}`}
                                  className="text-slate-500 hover:text-slate-900"
                                />
                              }
                            >
                              <MoreVertical className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-36">
                              <DropdownMenuItem
                                onClick={() => setViewingProduct(product)}
                              >
                                <Eye className="size-4" />
                                <span>View</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => setEditingProduct(product)}
                              >
                                <Pencil className="size-4" />
                                <span>Edit</span>
                              </DropdownMenuItem>
                              {product.is_active && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => setDeletingProduct(product)}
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

      <ProductDetailsModal
        product={viewingProduct}
        onClose={() => setViewingProduct(null)}
      />

      <Modal
        open={Boolean(editingProduct)}
        onOpenChange={(open) => !open && setEditingProduct(null)}
        disablePointerDismissal
      >
        <Modal.Content className="max-h-[85vh] overflow-y-auto custom-scrollbar sm:max-w-2xl">
          <Modal.Header>
            <Modal.Title>Edit product</Modal.Title>
            <Modal.Description>
              Update product details and manage variants.
            </Modal.Description>
          </Modal.Header>

          {editingProduct && (
            <ProductForm
              key={editingProduct.id}
              product={editingProduct}
              onSuccess={() => setEditingProduct(null)}
            />
          )}
        </Modal.Content>
      </Modal>

      <DeleteProductModal
        product={deletingProduct}
        onClose={() => setDeletingProduct(null)}
      />
    </>
  );
}

export default ProductsTable;
