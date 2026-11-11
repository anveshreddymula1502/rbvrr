import { StyleSheet, View } from 'react-native';
import { Text, useTheme, type MD3Theme } from 'react-native-paper';

import { DateBadge } from '@/components/DateBadge';
import { ListCard } from '@/components/ListCard';

import type { EventType, SchoolEvent } from '../api';
import { EVENT_TYPE_LABELS, eventDateRange } from '../eventDays';

// One colour per event type, from the school theme so it works in dark mode too.
export function eventColor(type: EventType, colors: MD3Theme['colors']): string {
  return {
    holiday: colors.error,
    exam: colors.primary,
    event: colors.secondary,
    ptm: colors.tertiary,
  }[type];
}

export function EventCard({ event }: { event: SchoolEvent }) {
  const { colors } = useTheme();
  return (
    <ListCard
      title={event.title}
      subtitle={event.description || undefined}
      meta={`${EVENT_TYPE_LABELS[event.type]} · ${eventDateRange(event)}`}
      left={<DateBadge date={event.startDate} />}
      right={
        <View
          style={[styles.typeBar, { backgroundColor: eventColor(event.type, colors) }]}
          accessible={false}
        />
      }
    />
  );
}

// Explains the dot colours under the month grid.
export function EventLegend() {
  const { colors } = useTheme();
  return (
    <View style={styles.legend} accessible={false} importantForAccessibility="no-hide-descendants">
      {(Object.keys(EVENT_TYPE_LABELS) as EventType[]).map((type) => (
        <View key={type} style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: eventColor(type, colors) }]} />
          <Text variant="labelSmall">{EVENT_TYPE_LABELS[type]}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  typeBar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
});
