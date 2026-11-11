import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { MD3LightTheme, PaperProvider } from 'react-native-paper';

import { AuthProvider } from '@/features/auth/components/AuthProvider';
import { queryClient } from '@/lib/queryClient';

// The school theme replaces MD3LightTheme in prompt 1.2.
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={MD3LightTheme}>
        <AuthProvider>{children}</AuthProvider>
      </PaperProvider>
    </QueryClientProvider>
  );
}
