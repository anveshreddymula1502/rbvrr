import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

// "Label / value" with a Copy button, for typing payment details into any UPI app.
export function CopyRow({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          {label}
        </Text>
        <Text variant="titleSmall" selectable>
          {value}
        </Text>
      </View>
      <Button
        compact
        mode="text"
        icon={copied ? 'check' : 'content-copy'}
        accessibilityLabel={`Copy ${label}`}
        onPress={async () => {
          await Clipboard.setStringAsync(value);
          setCopied(true);
        }}
      >
        {copied ? 'Copied' : 'Copy'}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 8 },
  text: { flex: 1 },
});
