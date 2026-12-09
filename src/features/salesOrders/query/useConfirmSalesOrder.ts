import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { confirmSalesOrder } from "@/services/salesOrders/salesOrders";

export function useConfirmSalesOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId: string) => confirmSalesOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-orders"] });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["stock-movements"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Order confirmed and stock deducted");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Failed to confirm order.",
      );
    },
  });
}
