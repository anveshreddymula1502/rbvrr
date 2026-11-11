import { useQuery } from '@tanstack/react-query';
import { endOfMonth, startOfMonth } from 'date-fns';

import { toDateString } from '@/lib/dates';

import { fetchEventsBetween, fetchUpcomingEvents } from './api';

export function useMonthEvents(month: Date) {
  const from = toDateString(startOfMonth(month));
  const to = toDateString(endOfMonth(month));
  return useQuery({
    queryKey: ['events', from, to],
    queryFn: () => fetchEventsBetween(from, to),
  });
}

export function useUpcomingEvents(today: string) {
  return useQuery({
    queryKey: ['events-upcoming', today],
    queryFn: () => fetchUpcomingEvents(today),
  });
}
