import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

function InventoryTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={index} className="border-slate-100">
          <TableCell className="px-5 py-4">
            <Skeleton className="h-10 w-40" />
          </TableCell>
          <TableCell className="px-3 py-4">
            <Skeleton className="mx-auto h-4 w-20" />
          </TableCell>
          <TableCell className="px-3 py-4">
            <Skeleton className="mx-auto h-4 w-28" />
          </TableCell>
          <TableCell className="px-3 py-4">
            <Skeleton className="mx-auto h-4 w-10" />
          </TableCell>
          <TableCell className="px-3 py-4">
            <Skeleton className="mx-auto h-4 w-10" />
          </TableCell>
          <TableCell className="px-3 py-4">
            <Skeleton className="mx-auto h-6 w-20 rounded-full" />
          </TableCell>
          <TableCell className="px-4 py-4">
            <Skeleton className="mx-auto h-4 w-20" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default InventoryTableSkeleton;
