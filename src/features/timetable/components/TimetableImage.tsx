import { Image, Linking, StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';

import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';

import { useTimetableImageUrl } from '../hooks';

// For classes whose timetable is a photo or scan rather than rows.
export function TimetableImage({ path, className }: { path: string; className: string }) {
  const url = useTimetableImageUrl(path);

  if (url.isPending) return <LoadingView />;
  if (url.isError) {
    return <ErrorView message="Could not load the timetable." onRetry={() => url.refetch()} />;
  }

  return (
    <>
      <Image
        source={{ uri: url.data }}
        style={styles.image}
        resizeMode="contain"
        accessibilityLabel={`Timetable for ${className}`}
      />
      <Button mode="outlined" icon="magnify-plus-outline" onPress={() => Linking.openURL(url.data)}>
        Open full size
      </Button>
    </>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', aspectRatio: 1.4 },
});
