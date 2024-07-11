import { QueryClient } from "@tanstack/react-query";

export const BASE_URL = process.env.PLASMO_PUBLIC_BASE_URL;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});
