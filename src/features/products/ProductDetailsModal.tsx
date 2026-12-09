import { useState } from "react";
import { Package } from "lucide-react";
import Modal from "@/components/shared/Modal";
import Pagination from "@/components/shared/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@/types/products";

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
}

const PAGE_SIZE = 8;

function ProductDetailsModal({ product, onClose }: ProductDetailsModalProps) {
  const [page, setPage] = useState(1);

  if (!product) return null;

  const totalPages = Math.max(
    1,
    Math.ceil(product.product_variants.length / PAGE_SIZE),
  );
  const currentPage = Math.min(page, totalPages);
  const paginatedVariants = product.product_variants.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function handleOpenChange(open: boolean) {
    if (!open) {
      setPage(1);
      onClose();
    }
  }

  return (
    <Modal open={Boolean(product)} onOpenChange={handleOpenChange}>
      <Modal.Content className="flex max-h-[90vh] flex-col sm:max-w-3xl">
        <Modal.Header>
          <div className="flex items-center gap-2.5">
            <Modal.Title>{product.name}</Modal.Title>
            <Badge
              className={
                product.is_active
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }
            >
              {product.is_active ? "Active" : "Inactive"}
            </Badge>
          </div>
          <Modal.Description>
            {product.sku ? `${product.sku} • ` : ""}
            {product.categories?.name ?? "Uncategorized"} •{" "}
            {product.product_variants.length} variants
          </Modal.Description>
        </Modal.Header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1 custom-scrollbar">
          <div className="flex items-start gap-4">
            {product.main_image_url ? (
              <img
                src={product.main_image_url}
                alt={product.name}
                className="size-16 rounded-xl object-cover"
              />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
                <Package className="size-7" />
              </div>
            )}
            <p className="text-sm text-slate-600">
              {product.description || "No description provided."}
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200">
            <div className="max-h-56 overflow-y-auto custom-scrollbar">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="px-3">SKU</TableHead>
                    <TableHead className="px-3">Color</TableHead>
                    <TableHead className="px-3">Size</TableHead>
                    <TableHead className="px-3">Cost</TableHead>
                    <TableHead className="px-3">Selling</TableHead>
                    <TableHead className="px-3">Stock</TableHead>
                    <TableHead className="px-3">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedVariants.map((variant) => {
                    const isVariantActive =
                      product.is_active && variant.is_active;

                    return (
                      <TableRow
                        key={variant.id}
                        className={isVariantActive ? "" : "opacity-65"}
                      >
                        <TableCell className="px-3 font-medium">
                          {variant.sku}
                        </TableCell>
                        <TableCell className="px-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="size-3 shrink-0 rounded-full border border-slate-300"
                              style={{
                                backgroundColor: variant.color_hex ?? "#cbd5e1",
                              }}
                            />
                            <span>{variant.color}</span>
                          </div>
                        </TableCell>
                        <TableCell className="px-3">{variant.size}</TableCell>
                        <TableCell className="px-3 tabular-nums">
                          {formatCurrency(variant.cost_price)}
                        </TableCell>
                        <TableCell className="px-3 font-medium tabular-nums">
                          {formatCurrency(variant.selling_price)}
                        </TableCell>
                        <TableCell className="px-3 tabular-nums">
                          {variant.inventory?.quantity ?? 0} units
                        </TableCell>
                        <TableCell className="px-3">
                          <Badge
                            className={
                              isVariantActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }
                          >
                            {isVariantActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {totalPages > 1 && (
              <div className="border-t border-slate-100 px-4 py-3">
                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            )}
          </div>
        </div>

        <Modal.Footer>
          <Modal.Close render={<Button type="button" variant="outline" />}>
            Close
          </Modal.Close>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}

export default ProductDetailsModal;
