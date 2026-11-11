import { useState } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { Button, HelperText } from 'react-native-paper';

type Props = {
  path: string; // storage path, e.g. "<class id>/worksheet.pdf"
  // Returns a short-lived signed URL for the file (from the feature's api.ts).
  getUrl: (path: string) => Promise<string>;
  label?: string;
};

// Opens a PDF or image attachment in the phone's viewer.
export function AttachmentLink({ path, getUrl, label }: Props) {
  const [opening, setOpening] = useState(false);
  const [failed, setFailed] = useState(false);
  const isPdf = path.toLowerCase().endsWith('.pdf');
  const fileName = path.split('/').pop() ?? path;

  const open = async () => {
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
    <>
      <Button
        mode="outlined"
        icon={isPdf ? 'file-pdf-box' : 'image-outline'}
        onPress={open}
        loading={opening}
        disabled={opening}
        contentStyle={styles.content}
      >
        {label ?? fileName}
      </Button>
      <HelperText type="error" visible={failed}>
        Could not open the attachment. Please try again.
      </HelperText>
    </>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'flex-start' },
});
