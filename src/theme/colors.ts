import { MD3LightTheme, type MD3Theme } from 'react-native-paper';

// Colours measured from the R.B.V.R.R. Society seal (assets/logo.png).
export const brand = {
  blue: '#082776', // outer ring, lettering and portrait
  gold: '#FFC107', // the two thin rings
  cream: '#FEFCEF', // inner field
};

type Colors = MD3Theme['colors'];

// Minimal look, always light (the app ignores phone dark mode): one plain background, light neutral cards (elevation.level1) with a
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
  backdrop: 'rgba(22, 24, 29, 0.4)',
};

// Attendance calendar: a soft fill for the day and a darker colour for its number,
// chosen so the number stays readable (contrast above 4.5:1 on its fill).
export const attendanceColors = {
  present: { fill: '#D9F2E1', text: '#17652F' }, // green
  absent: { fill: lightColors.errorContainer, text: lightColors.error }, // red
  leave: { fill: '#FFF1C2', text: '#6E5200' }, // yellow
  holiday: { fill: lightColors.surfaceVariant, text: lightColors.onSurfaceVariant }, // grey
};
