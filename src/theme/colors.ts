import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

// Colours measured from the R.B.V.R.R. Society seal (assets/logo.png).
export const brand = {
  blue: '#082776', // outer ring, lettering and portrait
  gold: '#FFC107', // the two thin rings
  cream: '#FEFCEF', // inner field
};

type Colors = MD3Theme['colors'];

// Minimal look: one plain background, light neutral cards (elevation.level1) with a
// hairline border (outlineVariant), and the school blue only for actions and selection.
// Neutral greys instead of Paper's tinted elevation, so every surface matches.

export const lightColors: Colors = {
  ...MD3LightTheme.colors,
  primary: brand.blue,
  onPrimary: '#FFFFFF',
  primaryContainer: '#E6EBF8',
  onPrimaryContainer: '#00164F',
  // Paper uses secondaryContainer for selected chips and the active tab: a pale blue.
  secondary: '#5A6478',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#E6EBF8',
  onSecondaryContainer: '#0A1F5C',
  tertiary: '#3A5BA9',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#DDE5FA',
  onTertiaryContainer: '#001945',
  error: '#B3261E',
  onError: '#FFFFFF',
  errorContainer: '#FDECEA',
  onErrorContainer: '#410E0B',
  background: '#FFFFFF',
  onBackground: '#16181D',
  surface: '#FFFFFF',
  onSurface: '#16181D',
  surfaceVariant: '#F2F3F5',
  onSurfaceVariant: '#5B6170',
  outline: '#8A909C',
  outlineVariant: '#E4E6EA',
  inverseSurface: '#2B2E35',
  inverseOnSurface: '#F2F3F5',
  inversePrimary: '#B5C4FF',
  elevation: {
    level0: 'transparent',
    level1: '#F7F8FA', // cards
    level2: '#F2F3F5',
    level3: '#EDEFF2',
    level4: '#EAECEF',
    level5: '#E6E8EC',
  },
  surfaceDisabled: 'rgba(22, 24, 29, 0.12)',
  onSurfaceDisabled: 'rgba(22, 24, 29, 0.38)',
  backdrop: 'rgba(22, 24, 29, 0.55)', // behind menus and dialogs
};

export const darkColors: Colors = {
  ...MD3DarkTheme.colors,
  primary: '#B5C4FF',
  onPrimary: '#00287A',
  primaryContainer: '#22315A',
  onPrimaryContainer: '#DCE1FF',
  secondary: '#B9C1D4',
  onSecondary: '#232B3C',
  secondaryContainer: '#26324F',
  onSecondaryContainer: '#DCE1FF',
  tertiary: '#B0C6FF',
  onTertiary: '#002D6E',
  tertiaryContainer: '#1E438F',
  onTertiaryContainer: '#D9E2FF',
  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#5C1A16',
  onErrorContainer: '#FFDAD6',
  background: '#111318',
  onBackground: '#E6E7EB',
  surface: '#111318',
  onSurface: '#E6E7EB',
  surfaceVariant: '#22252C',
  onSurfaceVariant: '#B4B9C4',
  outline: '#7D8390',
  outlineVariant: '#2A2E36',
  inverseSurface: '#E6E7EB',
  inverseOnSurface: '#2B2E35',
  inversePrimary: brand.blue,
  elevation: {
    level0: 'transparent',
    level1: '#191B21', // cards
    level2: '#1E2128',
    level3: '#22252C',
    level4: '#252830',
    level5: '#292C34',
  },
  surfaceDisabled: 'rgba(230, 231, 235, 0.12)',
  onSurfaceDisabled: 'rgba(230, 231, 235, 0.38)',
  backdrop: 'rgba(0, 0, 0, 0.6)',
};
