import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

function ProductsTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={index} className="border-slate-100">
          <TableCell className="px-5 py-4">
            <Skeleton className="h-10 w-40" />
          </TableCell>
          <TableCell className="px-2 py-4">
            <Skeleton className="mx-auto h-4 w-20" />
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
          <TableCell className="px-3 py-4">
            <Skeleton className="mx-auto size-7 rounded-md" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default ProductsTableSkeleton;
