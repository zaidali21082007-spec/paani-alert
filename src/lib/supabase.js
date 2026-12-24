import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Fetch the latest 20 water reports from Supabase, newest first.
 */
export async function fetchWaterReports() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    );
  }

  const { data, error } = await supabase
    .from('water_reports')
    .select('id, type, neighborhood, lat, lng, note, created_at')
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    throw new Error(error.message || 'Failed to load water reports.');
  }

  return data ?? [];
}

/**
 * Insert a new water report into Supabase and return the created row.
 */
export async function createWaterReport({ type, neighborhood, lat, lng, note }) {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    );
  }

  const payload = {
    type,
    neighborhood: neighborhood.trim(),
    lat: Number(lat),
    lng: Number(lng),
    note: note ? note.trim() : null,
  };

  const { data, error } = await supabase
    .from('water_reports')
    .insert([payload])
    .select('id, type, neighborhood, lat, lng, note, created_at')
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to submit water report.');
  }

  return data;
}
