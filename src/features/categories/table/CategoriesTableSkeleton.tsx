import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

function CategoriesTableSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, index) => (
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
      ))}
    </>
  );
}

export default CategoriesTableSkeleton;
