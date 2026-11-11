import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type EventType = Database['public']['Enums']['event_type'];

export type SchoolEvent = {
  id: string;
  title: string;
  description: string;
  startDate: string; // yyyy-MM-dd
  endDate: string; // yyyy-MM-dd, same as startDate for one-day events
  type: EventType;
};

const SELECT = 'id, title, description, start_date, end_date, type';

type Row = {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  type: EventType;
};

function toEvent(row: Row): SchoolEvent {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    startDate: row.start_date,
    endDate: row.end_date,
    type: row.type,
  };
}

// Events that touch the range at all (including ones that start before it or end after it).
export async function fetchEventsBetween(from: string, to: string): Promise<SchoolEvent[]> {
  const { data, error } = await supabase
    .from('events')
    .select(SELECT)
    .lte('start_date', to)
    .gte('end_date', from)
    .order('start_date');
  if (error) throw error;
  return data.map(toEvent);
}

// Events that have not finished yet, soonest first.
export async function fetchUpcomingEvents(today: string, limit = 10): Promise<SchoolEvent[]> {
  const { data, error } = await supabase
    .from('events')
    .select(SELECT)
    .gte('end_date', today)
    .order('start_date')
    .limit(limit);
  if (error) throw error;
  return data.map(toEvent);
}
