import { MD3LightTheme, type MD3Theme } from 'react-native-paper';

import { lightColors } from './colors';

export { attendanceColors, brand } from './colors';

export const lightTheme: MD3Theme = { ...MD3LightTheme, colors: lightColors };

// The school seal, cut out on a transparent background (512 x 512).
export const schoolLogo = require('../../assets/images/logo.png');
