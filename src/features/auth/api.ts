import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

import { isNotRegisteredAuthError, NotRegisteredError } from './errors';
import { toE164 } from './phone';

export type Profile = Database['public']['Tables']['profiles']['Row'];

export async function sendOtp(mobile: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    phone: toE164(mobile),
    // Only numbers registered by the school office may log in.
    options: { shouldCreateUser: false },
  });
  if (isNotRegisteredAuthError(error)) throw new NotRegisteredError();
  if (error) throw error;
}

export async function verifyOtp(mobile: string, code: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    phone: toE164(mobile),
    token: code,
    type: 'sms',
  });
  if (error) throw error;
}

// The logged-in user's profile, or null if the office has not created one.
export async function fetchMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
