import { DarkTheme, DefaultTheme } from 'expo-router';
import type { MD3Theme } from 'react-native-paper';

import { darkTheme, lightTheme } from './index';

// The app colours for navigation headers and screen backgrounds.
function navigationTheme(base: typeof DefaultTheme, theme: MD3Theme): typeof DefaultTheme {
  const { colors } = theme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.background, // headers and tab bar match the page
      text: colors.onSurface,
      border: colors.outlineVariant,
      notification: colors.error,
    },
  };
}

export const lightNavigationTheme = navigationTheme(DefaultTheme, lightTheme);
export const darkNavigationTheme = navigationTheme(DarkTheme, darkTheme);

// Flat headers: same white as the page, no shadow, semibold title.
export function headerOptions(colors: MD3Theme['colors']) {
  return {
    headerStyle: { backgroundColor: colors.background },
    headerShadowVisible: false,
    headerTitleStyle: { fontWeight: '600' as const },
    headerTintColor: colors.onSurface,
  };
}
