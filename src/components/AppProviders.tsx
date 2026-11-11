import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { PaperProvider } from 'react-native-paper';

import { AuthProvider } from '@/features/auth/components/AuthProvider';
import { queryClient } from '@/lib/queryClient';
import { lightTheme } from '@/theme';
import { lightNavigationTheme } from '@/theme/navigation';

// The app is always light (white), whatever the phone's dark-mode setting.
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={lightTheme}>
        <ThemeProvider value={lightNavigationTheme}>
          <StatusBar style="dark" />
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </PaperProvider>
    </QueryClientProvider>
  );
}
