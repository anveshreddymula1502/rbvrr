import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from 'react-native-paper';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

// The one card style in the app: light neutral fill, hairline border, no shadow.
export function Panel({ children, onPress, style, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const look = [
    styles.panel,
    { backgroundColor: colors.elevation.level1, borderColor: colors.outlineVariant },
    style,
  ];

  if (!onPress) return <View style={look}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      android_ripple={{ color: colors.surfaceVariant }}
      style={({ pressed }) => [look, pressed && { backgroundColor: colors.surfaceVariant }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 14 },
});
