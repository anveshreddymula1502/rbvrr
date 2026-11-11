import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput as NativeInput, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

const LENGTH = 6;

type Props = {
  value: string;
  onChange: (code: string) => void;
  onComplete: (code: string) => void; // called once all 6 digits are in
  error?: boolean;
};

// Six boxes for the SMS code. One invisible text field sits behind them, so typing,
// pasting and SMS autofill all work as with a normal field.
export function OtpBoxes({ value, onChange, onComplete, error }: Props) {
  const { colors } = useTheme();
  const input = useRef<ComponentRef<typeof NativeInput>>(null);
  const [focused, setFocused] = useState(true);

  return (
    <Pressable onPress={() => input.current?.focus()} style={styles.row} accessible={false}>
      {Array.from({ length: LENGTH }, (_, i) => {
        const active = focused && i === Math.min(value.length, LENGTH - 1);
        return (
          <View
            key={i}
            style={[
              styles.box,
              {
                borderColor: error ? colors.error : active ? colors.primary : colors.outlineVariant,
                borderWidth: active || error ? 2 : 1,
                backgroundColor: value[i] ? colors.background : colors.elevation.level1,
              },
            ]}
          >
            <Text variant="headlineSmall" style={styles.digit}>
              {value[i] ?? ''}
            </Text>
          </View>
        );
      })}
      <NativeInput
        ref={input}
        value={value}
        onChangeText={(text) => {
          const code = text.replace(/\D/g, '').slice(0, LENGTH);
          onChange(code);
          if (code.length === LENGTH) onComplete(code);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
        maxLength={LENGTH}
        autoFocus
        caretHidden
        accessibilityLabel="6-digit code"
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  box: {
    flex: 1,
    maxWidth: 52,
    aspectRatio: 0.85,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontWeight: '700' },
  // Covers the boxes (so a tap anywhere focuses it) but is not seen.
  hidden: { ...StyleSheet.absoluteFill, opacity: 0.01, color: 'transparent' },
});
