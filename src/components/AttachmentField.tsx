import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Icon, IconButton, Text, useTheme } from 'react-native-paper';

import {
  FileProblem,
  pickDocument,
  pickPhoto,
  type AttachmentState,
  type PickedFile,
} from '@/lib/upload';

import { Panel } from './Panel';

type Props = {
  value: AttachmentState;
  onChange: (value: AttachmentState) => void;
  disabled?: boolean;
};

const sizeText = (bytes: number | null) =>
  bytes === null
    ? ''
    : ` · ${bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`}`;

// One optional attachment: take a photo, choose a photo, or choose a PDF/image file.
// Shows the chosen (or already saved) file with a button to remove it.
export function AttachmentField({ value, onChange, disabled = false }: Props) {
  const { colors } = useTheme();
  const [problem, setProblem] = useState<string | null>(null);
  const current: { name: string; detail: string } | null = value.picked
    ? { name: value.picked.name, detail: `New file${sizeText(value.picked.size)}` }
    : value.existingPath && !value.removed
      ? { name: 'Attached file', detail: 'Saved earlier' }
      : null;

  const choose = async (pick: () => Promise<PickedFile | null>) => {
    setProblem(null);
    try {
      const file = await pick();
      if (file) onChange({ ...value, picked: file });
    } catch (error) {
      setProblem(
        error instanceof FileProblem ? error.message : 'Could not open that file. Try another.',
      );
    }
  };

  return (
    <View style={styles.block}>
      <Text variant="labelLarge" style={{ color: colors.onSurfaceVariant }}>
        Attachment (optional) · PDF or photo, up to 5 MB
      </Text>
      {current ? (
        <Panel style={styles.file}>
          <Icon source="paperclip" size={20} color={colors.primary} />
          <View style={styles.grow}>
            <Text variant="bodyMedium" numberOfLines={1}>
              {current.name}
            </Text>
            <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
              {current.detail}
            </Text>
          </View>
          <IconButton
            icon="close"
            size={20}
            disabled={disabled}
            onPress={() => onChange({ ...value, picked: null, removed: true })}
            accessibilityLabel="Remove attachment"
          />
        </Panel>
      ) : null}
      <View style={styles.buttons}>
        <Button
          mode="outlined"
          icon="camera"
          compact
          disabled={disabled}
          onPress={() => choose(() => pickPhoto('camera'))}
        >
          Camera
        </Button>
        <Button
          mode="outlined"
          icon="image"
          compact
          disabled={disabled}
          onPress={() => choose(() => pickPhoto('library'))}
        >
          Photo
        </Button>
        <Button
          mode="outlined"
          icon="file-pdf-box"
          compact
          disabled={disabled}
          onPress={() => choose(pickDocument)}
        >
          File
        </Button>
      </View>
      {problem ? (
        <HelperText type="error" padding="none">
          {problem}
        </HelperText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 8 },
  file: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  grow: { flex: 1 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
