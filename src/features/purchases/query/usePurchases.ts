import { useQuery } from "@tanstack/react-query";
import { getPurchases } from "@/services/purchases/purchases";

export function usePurchases() {
  return useQuery({
    queryKey: ["purchases"],
    queryFn: getPurchases,
  });
}
