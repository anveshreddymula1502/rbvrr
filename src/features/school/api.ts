import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type School = Database['public']['Tables']['school']['Row'];

// The single school row. Readable before login, so the login screen can use it.
export async function fetchSchool(): Promise<School | null> {
  const { data, error } = await supabase.from('school').select('*').maybeSingle();
  if (error) throw error;
  return data;
}
