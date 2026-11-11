import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { AuthProvider } from '@/features/auth/components/AuthProvider';
import { queryClient } from '@/lib/queryClient';
import { darkTheme, lightTheme } from '@/theme';
import { darkNavigationTheme, lightNavigationTheme } from '@/theme/navigation';

// Follows the phone's light/dark setting.
export function AppProviders({ children }: { children: ReactNode }) {
  const isDark = useColorScheme() === 'dark';
  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={isDark ? darkTheme : lightTheme}>
        <ThemeProvider value={isDark ? darkNavigationTheme : lightNavigationTheme}>
          <StatusBar style="auto" />
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </PaperProvider>
    </QueryClientProvider>
  );
}
