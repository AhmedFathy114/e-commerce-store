import { useQuery } from "@tanstack/react-query";
import { getStockMovements } from "@/services/inventory/inventory";

export function useStockMovements(enabled = true) {
  return useQuery({
    queryKey: ["stock-movements"],
    queryFn: getStockMovements,
    enabled,
  });
}
