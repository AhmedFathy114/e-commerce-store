import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { loginWithEmail } from "@/services/auth/auth";
import type { LoginPayload } from "@/types/auth";

export function useLogin() {
  return useMutation({
    mutationFn: (payload: LoginPayload) => loginWithEmail(payload),
    onSuccess: () => {
      toast.success("Signed in successfully");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to sign in");
    },
  });
}
