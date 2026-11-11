import { supabase } from '@/lib/supabase';

export type Bucket = 'notices' | 'homework' | 'report-cards' | 'gallery' | 'avatars' | 'timetables';

const LINK_SECONDS = 600; // long enough to open the file, short enough not to be shared around

// A temporary link to a private file. The storage rules decide whether this user may have it.
export async function getSignedFileUrl(bucket: Bucket, path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, LINK_SECONDS);
  if (error) throw error;
  return data.signedUrl;
}
