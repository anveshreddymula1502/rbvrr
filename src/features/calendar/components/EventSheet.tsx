import { StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { BottomSheet } from '@/components/BottomSheet';
import { DetailHeader } from '@/components/DetailHeader';

import type { SchoolEvent } from '../api';
import { EVENT_TYPE_LABELS, eventDateRange } from '../eventDays';

type Props = {
  event: SchoolEvent | null;
  onDismiss: () => void;
};

// A school event in a sheet that slides up from the bottom: what kind, when, details.
export function EventSheet({ event, onDismiss }: Props) {
  return (
    <BottomSheet visible={!!event} onDismiss={onDismiss}>
      {event ? (
        <>
          <DetailHeader
            overline={EVENT_TYPE_LABELS[event.type]}
            title={event.title}
            details={[eventDateRange(event)]}
          />
          {event.description ? (
            <Text variant="bodyLarge" selectable style={styles.body}>
              {event.description}
            </Text>
          ) : null}
        </>
      ) : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { lineHeight: 26 },
});
