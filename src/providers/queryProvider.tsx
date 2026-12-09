import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 1 * 60 * 1000,
      staleTime: 1 * 60 * 1000,
      networkMode: "always",
      retry: 1,
      refetchOnReconnect: true,
    },
    mutations: {
      networkMode: "always",
    },
  },
});

function QueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <ReactQueryDevtools />
        {children}
      </QueryClientProvider>
    </>
  );
}

export default QueryProvider;
