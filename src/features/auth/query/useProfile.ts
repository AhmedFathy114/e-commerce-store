import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/features/auth/query/useUser";
import { getCurrentProfile } from "@/services/auth/auth";

export function useProfile() {
  const { user } = useUser();

  return useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => getCurrentProfile(user!.id),
    enabled: Boolean(user?.id),
  });
}
