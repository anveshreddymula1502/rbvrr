import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

// The intro's moving parts. Each goes from 0 to 1; the screen turns that into size,
// position and opacity.
export type IntroValues = Record<
  'logo' | 'glow' | 'ring1' | 'ring2' | 'name' | 'line' | 'address' | 'exit',
  Animated.Value
>;

function fadeIn(value: Animated.Value, delay: number, duration = 500) {
  return Animated.timing(value, {
    toValue: 1,
    delay,
    duration,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: true,
  });
}

// Plays the intro once the phone's Reduce Motion setting is known. With Reduce Motion
// on, the logo starts at its final size and the rest only fades in (no rings, no sliding).
export function useIntroAnimation() {
  const [values] = useState<IntroValues>(() => ({
    logo: new Animated.Value(0),
    glow: new Animated.Value(0),
    ring1: new Animated.Value(0),
    ring2: new Animated.Value(0),
    name: new Animated.Value(0),
    line: new Animated.Value(0),
    address: new Animated.Value(0),
    exit: new Animated.Value(0),
  }));
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion, () => setReduceMotion(false));
  }, []);

  useEffect(() => {
    if (reduceMotion === null) return;
    let animation: Animated.CompositeAnimation;
    if (reduceMotion) {
      values.logo.setValue(1);
      animation = Animated.parallel(
        [values.glow, values.name, values.line, values.address].map((v) => fadeIn(v, 0, 400)),
      );
    } else {
      animation = Animated.parallel([
        // The logo settles from the native splash's size to its own, with a soft bounce.
        Animated.spring(values.logo, {
          toValue: 1,
          delay: 150,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }),
        fadeIn(values.glow, 150, 600),
        // Two gold rings ripple outward, like the rings on the seal.
        fadeIn(values.ring1, 100, 1100),
        fadeIn(values.ring2, 400, 1100),
        fadeIn(values.name, 500),
        fadeIn(values.line, 750, 450),
        fadeIn(values.address, 950, 450),
      ]);
    }
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, values]);

  return { values, reduceMotion };
}

// Fades the intro out, then calls `onDone`. The screen uses the first half of `exit`
// for the logo and text, the second half for the white background.
export function playExit(values: IntroValues, onDone: () => void) {
  Animated.timing(values.exit, {
    toValue: 1,
    duration: 600,
    easing: Easing.inOut(Easing.quad),
    useNativeDriver: true,
  }).start(() => onDone());
}
