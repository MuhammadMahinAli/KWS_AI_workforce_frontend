"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useState } from "react";
import type { AppMode } from "@/types/kws";
import { useUiStore } from "@/stores/ui-store";

const AppModeContext = createContext<AppMode>("demo");

export function useAppMode() {
  return useContext(AppModeContext);
}

export function AppProviders({
  children,
  initialMode,
}: {
  children: React.ReactNode;
  initialMode: AppMode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 20_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  const setAppMode = useUiStore((s) => s.setAppMode);
  useEffect(() => {
    setAppMode(initialMode);
  }, [initialMode, setAppMode]);

  return (
    <AppModeContext.Provider value={initialMode}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </AppModeContext.Provider>
  );
}
