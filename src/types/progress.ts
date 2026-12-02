import { DialectId, ScriptType, SourceLanguage } from './content';

export type DailyGoalMinutes = 5 | 10 | 15 | 20;

export interface SrsCard {
  vocabId: string;
  dialect: DialectId;
  box: number; // 0 = immediate/new mistake, 1..4 = spaced intervals
  dueAt: string; // ISO timestamp
  mistakeCount: number;
  correctStreak: number;
  lastReviewedAt?: string;
}

export interface UserProfile {
  id: string;
  email?: string;
  displayName: string;
  isGuest: boolean;
}

export interface DialectProgress {
  completedLessonIds: string[];
  lessonBestScores: Record<string, number>; // 0..100
  learnedVocabIds: string[];
}

export interface AppProgressState {
  hasCompletedOnboarding: boolean;
  sourceLanguage: SourceLanguage;
  activeDialect: DialectId;
  soraniScript: ScriptType;
  persianScript?: ScriptType;
  localAuthToken?: string | null;
  localAuthEmail?: string | null;
  localAuthSkipped?: boolean;
  soundEffectsEnabled?: boolean;
  themePreference?: 'system' | 'light' | 'dark'; // 'arabic' (RTL) | 'hawar' (LTR)
  dailyGoalMinutes: DailyGoalMinutes;
  fontScale: number; // 1.0 .. 1.3 for accessibility
  xp: number;
  todayXp: number;
  todayDate: string; // YYYY-MM-DD
  streakDays: number;
  lastActiveDate: string | null;
  hearts: number;
  maxHearts: number;
  progressByDialect: Record<DialectId, DialectProgress>;
  srsQueue: SrsCard[];
  profile: UserProfile;
  lastSyncedAt: string | null;
}
