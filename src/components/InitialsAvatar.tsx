import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

// "Venkat Rao" -> "VR", "K. Lakshmi" -> "KL"
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part.replace(/[^a-z]/gi, '')[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

type Props = {
  name: string;
  size?: number;
  background?: string; // when it sits on a pale blue background of its own
};

// A pale blue circle with someone's initials (no photos yet).
export function InitialsAvatar({ name, size = 40, background }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: background ?? colors.primaryContainer,
        },
      ]}
      accessible={false}
    >
      <Text style={[styles.text, { color: colors.primary, fontSize: size * 0.38 }]}>
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  text: { fontWeight: '600' },
});
