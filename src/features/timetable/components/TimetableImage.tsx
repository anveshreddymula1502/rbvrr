import { Image, Linking, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { Screen } from '@/components/Screen';

import { useTimetableImageUrl } from '../hooks';

// For classes whose timetable is a photo or scan rather than rows.
export function TimetableImage({ path, className }: { path: string; className: string }) {
  const url = useTimetableImageUrl(path);

  if (url.isPending) return <LoadingView />;
  if (url.isError) {
    return <ErrorView message="Could not load the timetable." onRetry={() => url.refetch()} />;
  }

  return (
    <Screen refreshing={url.isRefetching} onRefresh={() => url.refetch()}>
      <Text variant="titleMedium">{className}</Text>
      <Image
        source={{ uri: url.data }}
        style={styles.image}
        resizeMode="contain"
        accessibilityLabel={`Timetable for ${className}`}
      />
      <Button mode="outlined" icon="magnify-plus-outline" onPress={() => Linking.openURL(url.data)}>
        Open full size
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', aspectRatio: 1.4 },
});
