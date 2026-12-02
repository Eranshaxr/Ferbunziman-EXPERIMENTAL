import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DialectId, ScriptType, SourceLanguage } from '../types/content';
import { AppProgressState, DailyGoalMinutes, UserProfile } from '../types/progress';
import { scheduleSrsCorrect, scheduleSrsMistake } from '../engine/srs';
import { setAppLanguage } from '../i18n';
import { saveLocalProgress } from '../services/localAuthSync';

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayDateString(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function dailyGoalMinutesToXpTarget(minutes: DailyGoalMinutes): number {
  return minutes * 5; // e.g. 5 min = 25 XP, 10 min = 50 XP, 15 min = 75 XP, 20 min = 100 XP
}

const INITIAL_PROGRESS_STATE: AppProgressState = {
  hasCompletedOnboarding: false,
  sourceLanguage: 'de',
  activeDialect: 'kurmanci',
  soraniScript: 'arabic',
  persianScript: 'arabic',
  localAuthToken: null,
  localAuthEmail: null,
  localAuthSkipped: false,
  soundEffectsEnabled: true,
  themePreference: 'system',
  dailyGoalMinutes: 10,
  fontScale: 1.0,
  xp: 0,
  todayXp: 0,
  todayDate: getTodayDateString(),
  streakDays: 0,
  lastActiveDate: null,
  hearts: 5,
  maxHearts: 5,
  progressByDialect: {
    kurmanci: {
      completedLessonIds: [],
      lessonBestScores: {},
      learnedVocabIds: [],
    },
    sorani: {
      completedLessonIds: [],
      lessonBestScores: {},
      learnedVocabIds: [],
    },
  },
  srsQueue: [],
  profile: {
    id: 'local-guest',
    displayName: 'Guest',
    isGuest: true,
  },
  lastSyncedAt: null,
};

interface AppStore extends AppProgressState {
  completeOnboarding: (params: {
    sourceLanguage: SourceLanguage;
    dialect: DialectId;
    soraniScript: ScriptType;
    dailyGoalMinutes: DailyGoalMinutes;
  }) => void;
  setSourceLanguage: (lang: SourceLanguage) => void;
  setActiveDialect: (dialect: DialectId) => void;
  setSoraniScript: (script: ScriptType) => void;
  setPersianScript: (script: ScriptType) => void;
  setLocalAuth: (token: string, email: string, progress: Record<string, unknown> | null) => void;
  skipLocalAuth: () => void;
  setSoundEffectsEnabled: (enabled: boolean) => void;
  setThemePreference: (pref: 'system' | 'light' | 'dark') => void;
  toggleSoraniScript: () => void;
  setDailyGoalMinutes: (minutes: DailyGoalMinutes) => void;
  setFontScale: (scale: number) => void;
  loseHeart: () => void;
  refillHearts: () => void;
  recordExerciseMistake: (vocabIds: string[], dialect: DialectId) => void;
  recordSrsReviewSuccess: (vocabId: string, dialect: DialectId) => void;
  completeLesson: (params: {
    dialect: DialectId;
    lessonId: string;
    scorePercent: number;
    xpEarned: number;
    vocabIds: string[];
  }) => void;
  setProfile: (profile: UserProfile) => void;
  setLastSyncedAt: (iso: string) => void;
  resetProgress: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_PROGRESS_STATE,

      completeOnboarding: ({ sourceLanguage, dialect, soraniScript, dailyGoalMinutes }) => {
        setAppLanguage(sourceLanguage);
        set({
          hasCompletedOnboarding: true,
          sourceLanguage,
          activeDialect: dialect,
          soraniScript,
          dailyGoalMinutes,
        });
      },

      setSourceLanguage: (lang) => {
        setAppLanguage(lang, get().persianScript);
        set({ sourceLanguage: lang });
      },

      setActiveDialect: (dialect) => set({ activeDialect: dialect }),

      setSoraniScript: (script) => set({ soraniScript: script }),
      setLocalAuth: (token, email, progress) => {
        if (progress && typeof progress === 'object') {
          set({ ...progress, localAuthToken: token, localAuthEmail: email, localAuthSkipped: false } as Partial<AppStore>);
          const next = get();
          setAppLanguage(next.sourceLanguage, next.persianScript);
        } else {
          set({ localAuthToken: token, localAuthEmail: email, localAuthSkipped: false });
        }
      },
      skipLocalAuth: () => set({ localAuthSkipped: true }),
      setSoundEffectsEnabled: (enabled) => set({ soundEffectsEnabled: enabled }),
      setThemePreference: (pref) => set({ themePreference: pref }),
      setPersianScript: (script) => {
        setAppLanguage(get().sourceLanguage, script);
        set({ persianScript: script });
      },

      toggleSoraniScript: () =>
        set((state) => ({
          soraniScript: state.soraniScript === 'arabic' ? 'hawar' : 'arabic',
        })),

      setDailyGoalMinutes: (minutes) => set({ dailyGoalMinutes: minutes }),

      setFontScale: (scale) =>
        set({ fontScale: Math.min(1.3, Math.max(0.95, Number(scale.toFixed(2)))) }),

      loseHeart: () =>
        set((state) => ({
          hearts: Math.max(0, state.hearts - 1),
        })),

      refillHearts: () =>
        set((state) => ({
          hearts: state.maxHearts,
        })),

      recordExerciseMistake: (vocabIds, dialect) =>
        set((state) => {
          let nextQueue = state.srsQueue;
          for (const vocabId of vocabIds) {
            nextQueue = scheduleSrsMistake(nextQueue, vocabId, dialect);
          }
          return { srsQueue: nextQueue };
        }),

      recordSrsReviewSuccess: (vocabId, dialect) =>
        set((state) => ({
          srsQueue: scheduleSrsCorrect(state.srsQueue, vocabId, dialect),
          xp: state.xp + 5,
          todayXp:
            (state.todayDate === getTodayDateString() ? state.todayXp : 0) + 5,
          todayDate: getTodayDateString(),
        })),

      completeLesson: ({ dialect, lessonId, scorePercent, xpEarned, vocabIds }) => {
        const state = get();
        const today = getTodayDateString();
        const yesterday = getYesterdayDateString();

        const currentTodayXp = state.todayDate === today ? state.todayXp : 0;
        let nextStreak = state.streakDays;
        if (state.lastActiveDate === today) {
          nextStreak = Math.max(1, state.streakDays);
        } else if (state.lastActiveDate === yesterday) {
          nextStreak = state.streakDays + 1;
        } else {
          nextStreak = 1;
        }

        const prevDialectProgress = state.progressByDialect[dialect];
        const completedLessonIds = prevDialectProgress.completedLessonIds.includes(lessonId)
          ? prevDialectProgress.completedLessonIds
          : [...prevDialectProgress.completedLessonIds, lessonId];

        const prevBest = prevDialectProgress.lessonBestScores[lessonId] ?? 0;
        const learnedSet = new Set([...prevDialectProgress.learnedVocabIds, ...vocabIds]);

        set({
          xp: state.xp + xpEarned,
          todayXp: currentTodayXp + xpEarned,
          todayDate: today,
          streakDays: nextStreak,
          lastActiveDate: today,
          progressByDialect: {
            ...state.progressByDialect,
            [dialect]: {
              completedLessonIds,
              lessonBestScores: {
                ...prevDialectProgress.lessonBestScores,
                [lessonId]: Math.max(prevBest, scorePercent),
              },
              learnedVocabIds: Array.from(learnedSet),
            },
          },
        });
      },

      setProfile: (profile) => set({ profile }),

      setLastSyncedAt: (iso) => set({ lastSyncedAt: iso }),

      resetProgress: () => {
        setAppLanguage('de');
        set({
          ...INITIAL_PROGRESS_STATE,
          todayDate: getTodayDateString(),
        });
      },
    }),
    {
      name: 'ferbunziman-progress-v1',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state?.sourceLanguage) {
          setAppLanguage(state.sourceLanguage, state.persianScript ?? "arabic");
        }
      },
    }
  )
);

useAppStore.subscribe((state) => {
  if (state.localAuthToken) {
    saveLocalProgress(state.localAuthToken, JSON.parse(JSON.stringify(state)));
  }
});
