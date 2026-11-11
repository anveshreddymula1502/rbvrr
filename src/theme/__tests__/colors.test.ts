import { brand, darkColors, lightColors } from '../colors';

// WCAG contrast ratio between two #RRGGBB colours.
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const textPairs = [
  ['onPrimary', 'primary'],
  ['onPrimaryContainer', 'primaryContainer'],
  ['onSecondary', 'secondary'],
  ['onSecondaryContainer', 'secondaryContainer'],
  ['onBackground', 'background'],
  ['onSurfaceVariant', 'background'],
  ['primary', 'background'],
  ['secondary', 'background'],
  ['error', 'background'],
] as const;

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
])('%s theme', (_name, colors) => {
  test.each(textPairs)('%s is readable on %s (WCAG AA, 4.5:1)', (text, background) => {
    expect(contrast(colors[text], colors[background])).toBeGreaterThanOrEqual(4.5);
  });
});

test('light theme uses the school blue, gold and cream', () => {
  expect(lightColors.primary).toBe(brand.blue);
  expect(lightColors.secondaryContainer).toBe(brand.gold);
  expect(lightColors.background).toBe(brand.cream);
});
