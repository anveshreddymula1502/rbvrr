import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

import { darkColors, lightColors } from './colors';

export { brand } from './colors';

export const lightTheme: MD3Theme = { ...MD3LightTheme, colors: lightColors };
export const darkTheme: MD3Theme = { ...MD3DarkTheme, colors: darkColors };

// The school seal, cut out on a transparent background (512 x 512).
export const schoolLogo = require('../../assets/images/logo.png');
