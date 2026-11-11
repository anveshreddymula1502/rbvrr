import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

// Colours measured from the R.B.V.R.R. Society seal (assets/logo.png).
export const brand = {
  blue: '#082776', // outer ring, lettering and portrait
  gold: '#FFC107', // the two thin rings
  cream: '#FEFCEF', // inner field
};

type Colors = MD3Theme['colors'];

// Blends `top` over `base` (both #RRGGBB) at the given strength, for the MD3 elevation tints.
function mix(base: string, top: string, amount: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const rgb = [0, 1, 2].map((i) =>
    Math.round(channel(base, i) * (1 - amount) + channel(top, i) * amount),
  );
  return `rgb(${rgb.join(', ')})`;
}

function elevation(surface: string, tint: string): Colors['elevation'] {
  return {
    level0: 'transparent',
    level1: mix(surface, tint, 0.05),
    level2: mix(surface, tint, 0.08),
    level3: mix(surface, tint, 0.11),
    level4: mix(surface, tint, 0.12),
    level5: mix(surface, tint, 0.14),
  };
}

export const lightColors: Colors = {
  ...MD3LightTheme.colors,
  primary: brand.blue,
  onPrimary: '#FFFFFF',
  primaryContainer: '#DCE1FF',
  onPrimaryContainer: '#00164F',
  // Gold text is unreadable on cream, so gold is used as a container (badges, highlights)
  // and a darker gold carries text.
  secondary: '#795900',
  onSecondary: '#FFFFFF',
  secondaryContainer: brand.gold,
  onSecondaryContainer: '#261A00',
  tertiary: '#3A5BA9',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#D9E2FF',
  onTertiaryContainer: '#001945',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#410002',
  background: brand.cream,
  onBackground: '#1B1B1F',
  surface: brand.cream,
  onSurface: '#1B1B1F',
  surfaceVariant: '#E2E2EC',
  onSurfaceVariant: '#45464F',
  outline: '#767680',
  outlineVariant: '#C6C6D0',
  inverseSurface: '#303034',
  inverseOnSurface: '#F2F0F4',
  inversePrimary: '#B5C4FF',
  elevation: elevation(brand.cream, brand.blue),
  surfaceDisabled: 'rgba(27, 27, 31, 0.12)',
  onSurfaceDisabled: 'rgba(27, 27, 31, 0.38)',
  backdrop: 'rgba(46, 48, 56, 0.4)',
};

const darkSurface = '#121318';

export const darkColors: Colors = {
  ...MD3DarkTheme.colors,
  primary: '#B5C4FF',
  onPrimary: '#00287A',
  primaryContainer: brand.blue,
  onPrimaryContainer: '#DCE1FF',
  secondary: brand.gold,
  onSecondary: '#3F2E00',
  secondaryContainer: '#5B4300',
  onSecondaryContainer: '#FFDF9E',
  tertiary: '#B0C6FF',
  onTertiary: '#002D6E',
  tertiaryContainer: '#1E438F',
  onTertiaryContainer: '#D9E2FF',
  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',
  background: darkSurface,
  onBackground: '#E4E1E6',
  surface: darkSurface,
  onSurface: '#E4E1E6',
  surfaceVariant: '#45464F',
  onSurfaceVariant: '#C6C6D0',
  outline: '#90909A',
  outlineVariant: '#45464F',
  inverseSurface: '#E4E1E6',
  inverseOnSurface: '#303034',
  inversePrimary: brand.blue,
  elevation: elevation(darkSurface, '#B5C4FF'),
  surfaceDisabled: 'rgba(228, 225, 230, 0.12)',
  onSurfaceDisabled: 'rgba(228, 225, 230, 0.38)',
  backdrop: 'rgba(46, 48, 56, 0.4)',
};
