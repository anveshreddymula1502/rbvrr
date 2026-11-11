import { useEffect, useState, type ReactNode } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSchool } from '@/features/school/hooks';
import { schoolLogo } from '@/theme';

// True while the on-screen keyboard is open.
function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return open;
}

// The login and OTP screens: a soft blue band with the school's logo and name, and a
// white card for the form. The band shrinks while typing so the form stays above the
// keyboard, and the whole screen moves up with the keyboard and can scroll.
export function AuthScreen({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const { data: school } = useSchool();
  const typing = useKeyboardOpen();
  const logoSize = typing ? 48 : 88;

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.root, { backgroundColor: colors.primaryContainer }]}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <View style={[styles.band, { paddingTop: top + (typing ? 16 : 40) }]}>
          <View
            style={[
              styles.logoCircle,
              { width: logoSize + 16, height: logoSize + 16, backgroundColor: colors.background },
            ]}
          >
            <Image
              source={schoolLogo}
              style={{ width: logoSize, height: logoSize }}
              accessibilityRole="image"
              accessibilityLabel="School logo"
            />
          </View>
          <Text
            variant={typing ? 'titleSmall' : 'titleMedium'}
            style={[styles.school, { color: colors.onPrimaryContainer }]}
          >
            {school?.name ?? ' '}
          </Text>
          {!typing && school?.address ? (
            <Text variant="bodySmall" style={[styles.center, { color: colors.onSurfaceVariant }]}>
              {school.address}
            </Text>
          ) : null}
        </View>

        <View
          style={[styles.card, { backgroundColor: colors.background, paddingBottom: bottom + 24 }]}
        >
          <View style={styles.form}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1 },
  band: { alignItems: 'center', gap: 6, paddingHorizontal: 24, paddingBottom: 40 },
  logoCircle: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  school: { textAlign: 'center', fontWeight: '700', marginTop: 6 },
  center: { textAlign: 'center' },
  card: {
    flexGrow: 1,
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  // Keeps the form a comfortable width on tablets and the web.
  form: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: 4 },
});
