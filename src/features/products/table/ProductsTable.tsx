import { useState } from "react";
import Modal from "@/components/shared/Modal";
import Pagination from "@/components/shared/Pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import ProductForm from "@/features/products/form/ProductForm";
import ProductsTableRow from "@/features/products/table/ProductsTableRow";
import ProductsTableSkeleton from "@/features/products/table/ProductsTableSkeleton";
import { useProducts } from "@/features/products/query/useProducts";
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
                {totalCount.toLocaleString("en-EG")}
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
                <TableHead className="w-[22%] px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Product
                </TableHead>
                <TableHead className="w-[14%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  SKU
                </TableHead>
                <TableHead className="w-[14%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Category
                </TableHead>
                <TableHead className="w-[11%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Selling Price
                </TableHead>
                <TableHead className="w-[10%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Cost Price
                </TableHead>
                <TableHead className="w-[9%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Stock
                </TableHead>
                <TableHead className="w-[12%] px-2 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </TableHead>
                <TableHead className="w-[8%] px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isPending ? (
                <ProductsTableSkeleton />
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
                paginatedProducts.map((product) => (
                  <ProductsTableRow
                    key={product.id}
                    product={product}
                    status={getStockStatus(product)}
                    onView={setViewingProduct}
                    onEdit={setEditingProduct}
                    onDelete={setDeletingProduct}
                  />
                ))
              )}
            </TableBody>
          </Table>
        )}

        {totalPages > 1 && (
          <div className="border-t border-slate-100 px-6 py-4">
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onPageChange={(nextPage) => onUpdateFilters({ page: nextPage })}
            />
          </div>
        )}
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
