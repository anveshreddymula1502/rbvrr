import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { Card, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { MonthCalendar } from '@/components/MonthCalendar';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { parseDate, today as getToday } from '@/lib/dates';

import { eventsByDay } from '../eventDays';
import { useMonthEvents, useUpcomingEvents } from '../hooks';
import { EventCard, EventLegend, eventColor } from './EventCard';

// School calendar: month grid with a dot per event, the chosen day's events, and what's next.
export function CalendarView() {
  const { colors } = useTheme();
  const today = getToday();
  const [month, setMonth] = useState(() => parseDate(today));
  const [selectedDate, setSelectedDate] = useState(today);
  const monthEvents = useMonthEvents(month);
  const upcoming = useUpcomingEvents(today);

  const byDay = useMemo(() => eventsByDay(monthEvents.data ?? []), [monthEvents.data]);
  const dots = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(byDay).map(([day, events]) => [
          day,
          events.map((e) => eventColor(e.type, colors)),
        ]),
      ),
    [byDay, colors],
  );
  const dayEvents = byDay[selectedDate] ?? [];

  const refetch = () => {
    monthEvents.refetch();
    upcoming.refetch();
  };

  return (
    <Screen refreshing={monthEvents.isRefetching || upcoming.isRefetching} onRefresh={refetch}>
      <Card mode="contained">
        <Card.Content>
          <MonthCalendar
            month={month}
            onMonthChange={setMonth}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            today={today}
            dots={dots}
            describeDay={(date) => byDay[date]?.map((e) => e.title).join(', ')}
          />
          <EventLegend />
        </Card.Content>
      </Card>

      {monthEvents.isError || upcoming.isError ? (
        <ErrorView message="Could not load the school calendar." onRetry={refetch} />
      ) : (
        <>
          <SectionHeader title={format(parseDate(selectedDate), 'EEEE, d MMMM')} />
          {dayEvents.length === 0 ? (
            <EmptyState icon="calendar-blank-outline" message="Nothing on this day." />
          ) : (
            dayEvents.map((event) => <EventCard key={event.id} event={event} />)
          )}

          <SectionHeader title="Upcoming" />
          {upcoming.data?.length === 0 ? (
            <EmptyState icon="calendar-check-outline" message="No upcoming events." />
          ) : (
            upcoming.data?.map((event) => <EventCard key={event.id} event={event} />)
          )}
        </>
      )}
    </Screen>
  );
}
