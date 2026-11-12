import { StyleSheet, View, type ColorValue } from 'react-native';
import { Icon, type MD3Theme } from 'react-native-paper';

import { UnreadDot } from '@/components/UnreadDot';

// Outline icon normally, filled icon for the open tab. `dot` marks something unread.
export function tabIcon(outline: string, filled: string, dot = false) {
  return function TabIcon(props: { color: ColorValue; size: number; focused: boolean }) {
    // The tab bar always passes a plain colour string here.
    return (
      <View>
        <Icon source={props.focused ? filled : outline} color={props.color as string} size={24} />
        {dot ? <UnreadDot style={styles.dot} /> : null}
      </View>
    );
  };
}

// The bottom tab bar used by the parent and teacher areas. `bottom` is the phone's
// home-indicator inset, added below the icon and label.
export function tabBarOptions(colors: MD3Theme['colors'], bottom: number) {
  return {
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.onSurfaceVariant,
    tabBarStyle: {
      backgroundColor: colors.background,
      borderTopColor: colors.outlineVariant,
      borderTopWidth: StyleSheet.hairlineWidth,
      elevation: 0,
      height: 64 + bottom,
      paddingTop: 6,
      paddingBottom: 6 + bottom,
    },
    tabBarLabelStyle: { fontSize: 11, lineHeight: 14, fontWeight: '500' as const },
  };
}

const styles = StyleSheet.create({
  dot: { position: 'absolute', top: -2, right: -4 },
});
