import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from 'react-native-paper';

type Props = {
  style?: StyleProp<ViewStyle>; // e.g. to place it on the corner of an icon
};

// A small red dot meaning "something new here", on tab icons and the ☰ menu.
// Red is the navigation theme's notification colour. The thin ring keeps it
// visible over icons.
export function UnreadDot({ style }: Props) {
  const { colors } = useTheme();
  return (
    <View
      testID="unread-dot"
      style={[styles.dot, { backgroundColor: colors.error, borderColor: colors.background }, style]}
    />
  );
}

const styles = StyleSheet.create({
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5 },
});
