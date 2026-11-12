import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { useSchool } from '@/features/school/hooks';
import { brand, schoolLogo } from '@/theme';

import { playExit, useIntroAnimation } from '../hooks';

// The logo starts at the native splash's size (app.json imageWidth) so the hand-off
// is seamless, then settles to its own size.
const SPLASH_SIZE = 200;
const LOGO_SCALE = 0.7;
const LOGO_SIZE = SPLASH_SIZE * LOGO_SCALE;
// Shown at least this long, so the animation is not cut short on a fast phone.
export const MIN_SHOW_MS = 1800;

type Props = {
  ready: boolean; // the app knows whether someone is logged in
  onShown: () => void; // first drawn: the native splash can go
  onDone: () => void; // faded out
};

// The animated intro shown over the app while it starts: the school logo with gold
// rings rippling out, then the school name, a gold line and the address.
export function IntroScreen({ ready, onShown, onDone }: Props) {
  const { colors } = useTheme();
  const { data: school } = useSchool();
  const { values, reduceMotion } = useIntroAnimation();
  const [minTimeDone, setMinTimeDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeDone(true), MIN_SHOW_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready && minTimeDone) playExit(values, onDone);
  }, [ready, minTimeDone, values, onDone]);

  const logoScale = values.logo.interpolate({ inputRange: [0, 1], outputRange: [1, LOGO_SCALE] });
  const ring = (value: Animated.Value) => ({
    opacity: value.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.9, 0] }),
    transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }],
  });

  return (
    <Animated.View
      testID="intro"
      onLayout={onShown}
      style={[
        StyleSheet.absoluteFill,
        styles.root,
        {
          backgroundColor: colors.background,
          // Leaving happens in two halves, so the intro and the next screen never show
          // together: first the logo and text go, then the plain white fades away.
          opacity: values.exit.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1, 0] }),
        },
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: values.exit.interpolate({ inputRange: [0, 0.5], outputRange: [1, 0] }),
            transform: [
              {
                scale: values.exit.interpolate({
                  inputRange: [0, 0.5],
                  outputRange: [1, reduceMotion ? 1 : 0.94],
                  extrapolate: 'clamp',
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.centre}>
          <Animated.View
            style={[
              styles.glow,
              {
                backgroundColor: colors.primaryContainer,
                opacity: values.glow,
                transform: [
                  { scale: values.glow.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
                ],
              },
            ]}
          />
          {reduceMotion === false ? (
            <>
              <Animated.View
                style={[styles.ring, { borderColor: brand.gold }, ring(values.ring1)]}
              />
              <Animated.View
                style={[styles.ring, { borderColor: brand.gold }, ring(values.ring2)]}
              />
            </>
          ) : null}
          <Animated.Image
            source={schoolLogo}
            style={[styles.logo, { transform: [{ scale: logoScale }] }]}
            accessibilityRole="image"
            accessibilityLabel="School logo"
          />
        </View>

        <View style={styles.text}>
          <Animated.View
            style={{
              opacity: values.name,
              transform: [
                {
                  translateY: values.name.interpolate({
                    inputRange: [0, 1],
                    outputRange: [reduceMotion ? 0 : 14, 0],
                  }),
                },
              ],
            }}
          >
            <Text variant="titleLarge" style={[styles.name, { color: colors.primary }]}>
              {school?.name ?? ''}
            </Text>
          </Animated.View>
          <Animated.View
            style={[
              styles.line,
              {
                backgroundColor: brand.gold,
                opacity: values.line,
                transform: [{ scaleX: values.line }],
              },
            ]}
          />
          {school?.address ? (
            <Animated.Text
              style={[styles.address, { color: colors.onSurfaceVariant, opacity: values.address }]}
            >
              {school.address}
            </Animated.Text>
          ) : null}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { zIndex: 10 },
  // The logo sits exactly in the middle of the screen, where the native splash had it.
  centre: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  logo: { width: SPLASH_SIZE, height: SPLASH_SIZE },
  glow: { position: 'absolute', width: LOGO_SIZE + 56, height: LOGO_SIZE + 56, borderRadius: 999 },
  ring: {
    position: 'absolute',
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE / 2,
    borderWidth: 2,
  },
  // Just below the settled logo (and its glow).
  text: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    marginTop: LOGO_SIZE / 2 + 44,
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  name: { textAlign: 'center', fontWeight: '700' },
  line: { width: 56, height: 3, borderRadius: 2 },
  address: { textAlign: 'center', fontSize: 13, lineHeight: 18 },
});
