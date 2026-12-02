import { loginLocalUser, registerLocalUser } from './localAuthSync';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AppProgressState } from '../types/progress';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl!, supabaseAnonKey!);
  }
  return cachedClient;
}

export interface AuthResult {
  ok: boolean;
  userId?: string;
  email?: string;
  error?: string;
}

export async function signUpWithEmail(email: string, password: string): Promise<AuthResult> {
  const client = getSupabaseClient();
  if (!client) {
    try {
      const res = await registerLocalUser(email, password);
      return { ok: true, userId: res.email };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'PC-Server Fehler' };
    }
  }
  const { data, error } = await client.auth.signUp({ email, password });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, userId: data.user?.id, email: data.user?.email ?? email };
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  const client = getSupabaseClient();
  if (!client) {
    try {
      const res = await loginLocalUser(email, password);
      return { ok: true, userId: res.email };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'PC-Server Fehler' };
    }
  }
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, userId: data.user?.id, email: data.user?.email ?? email };
}

export async function signOutFromSupabase(): Promise<void> {
  const client = getSupabaseClient();
  if (client) {
    await client.auth.signOut();
  }
}

export async function pushProgressToSupabase(
  userId: string,
  state: AppProgressState
): Promise<{ ok: boolean; syncedAt?: string; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { ok: false, error: 'Supabase not configured.' };
  }

  const syncedAt = new Date().toISOString();
  const { error } = await client.from('learner_progress').upsert({
    user_id: userId,
    source_language: state.sourceLanguage,
    active_dialect: state.activeDialect,
    sorani_script: state.soraniScript,
    daily_goal_minutes: state.dailyGoalMinutes,
    xp: state.xp,
    streak_days: state.streakDays,
    last_active_date: state.lastActiveDate,
    hearts: state.hearts,
    progress_by_dialect: state.progressByDialect,
    srs_queue: state.srsQueue,
    updated_at: syncedAt,
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, syncedAt };
}
