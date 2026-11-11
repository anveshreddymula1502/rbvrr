import { useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, View } from 'react-native';
import { HelperText, Icon, Text, useTheme } from 'react-native-paper';

import { Panel } from './Panel';

type Props = {
  path: string; // storage path, e.g. "<class id>/worksheet.pdf"
  // Returns a short-lived signed URL for the file (from the feature's api.ts).
  getUrl: (path: string) => Promise<string>;
};

// A tappable file row that opens a PDF or image in the phone's viewer.
export function AttachmentLink({ path, getUrl }: Props) {
  const { colors } = useTheme();
  const [opening, setOpening] = useState(false);
  const [failed, setFailed] = useState(false);
  const isPdf = path.toLowerCase().endsWith('.pdf');
  const fileName = path.split('/').pop() ?? path;

  const open = async () => {
    if (opening) return;
    setOpening(true);
    setFailed(false);
    try {
      await Linking.openURL(await getUrl(path));
    } catch {
      setFailed(true);
    } finally {
      setOpening(false);
    }
  };

  return (
    <View>
      <Panel onPress={open} style={styles.row} accessibilityLabel={`Open attachment ${fileName}`}>
        <Icon source={isPdf ? 'file-pdf-box' : 'image-outline'} size={28} color={colors.primary} />
        <View style={styles.text}>
          <Text variant="titleSmall" numberOfLines={1}>
            {fileName}
          </Text>
          <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>
            {isPdf ? 'PDF document' : 'Image'} · Tap to open
          </Text>
        </View>
        {opening ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Icon source="open-in-new" size={20} color={colors.onSurfaceVariant} />
        )}
      </Panel>
      <HelperText type="error" visible={failed}>
        Could not open the attachment. Please try again.
      </HelperText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1 },
});
