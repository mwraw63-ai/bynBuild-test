import { AppDatabaseState, AppSettings, UserProfile, UserProgress } from '../../shared/models/types';

const STORAGE_KEY = 'medar_offline_db_v1';
const CURRENT_SCHEMA_VERSION = 1;

export function createDefaultSettings(): AppSettings {
  return {
    soundEnabled: true,
    soundVolume: 0.65,
    vibrationEnabled: true,
    reduceMotion: false,
    timerEnabled: true,
    fontScale: 'md',
    notificationsEnabled: true,
    hasSeenIntro: false,
    hasCompletedOnboarding: false,
  };
}

export function createDefaultUser(): UserProfile {
  return {
    id: 'local-player-1',
    name: 'مستكشف المعرفة',
    avatarId: 'compass',
    createdAt: new Date().toISOString(),
  };
}

export function createDefaultProgress(): UserProgress {
  return {
    xp: 0,
    coins: 50,
    totalCorrectAnswers: 0,
    totalAnswered: 0,
    currentCorrectStreak: 0,
    bestCorrectStreak: 0,
    dailyStreak: 0,
    bestDailyStreak: 0,
    levelProgress: {},
  };
}

export function createInitialDatabaseState(): AppDatabaseState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    user: createDefaultUser(),
    progress: createDefaultProgress(),
    sessions: [],
    activeSession: null,
    achievements: [],
    dailyChallenges: {},
    settings: createDefaultSettings(),
  };
}

function migrateDatabase(raw: Partial<AppDatabaseState>): AppDatabaseState {
  const base = createInitialDatabaseState();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    user: { ...base.user, ...(raw.user ?? {}) },
    progress: {
      ...base.progress,
      ...(raw.progress ?? {}),
      levelProgress: { ...(raw.progress?.levelProgress ?? {}) },
    },
    sessions: Array.isArray(raw.sessions) ? raw.sessions.slice(-120) : [],
    activeSession: raw.activeSession ?? null,
    achievements: Array.isArray(raw.achievements) ? raw.achievements : [],
    dailyChallenges: raw.dailyChallenges ?? {},
    settings: { ...base.settings, ...(raw.settings ?? {}) },
  };
}

export function loadDatabaseState(): AppDatabaseState {
  if (typeof window === 'undefined') return createInitialDatabaseState();
  try {
    const rawJson = window.localStorage.getItem(STORAGE_KEY);
    if (!rawJson) {
      const fresh = createInitialDatabaseState();
      saveDatabaseState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(rawJson) as Partial<AppDatabaseState>;
    if (!parsed || typeof parsed !== 'object') {
      return createInitialDatabaseState();
    }
    return migrateDatabase(parsed);
  } catch {
    // Graceful recovery from corrupted local storage
    const fresh = createInitialDatabaseState();
    saveDatabaseState(fresh);
    return fresh;
  }
}

export function saveDatabaseState(state: AppDatabaseState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors on restricted environments
  }
}

export function resetDatabaseProgress(keepSettings = true): AppDatabaseState {
  const current = loadDatabaseState();
  const next = createInitialDatabaseState();
  if (keepSettings) {
    next.settings = {
      ...current.settings,
      hasSeenIntro: true,
      hasCompletedOnboarding: true,
    };
    next.user = {
      ...next.user,
      name: current.user.name,
      avatarId: current.user.avatarId,
    };
  }
  saveDatabaseState(next);
  return next;
}

export function exportDatabaseBackup(state: AppDatabaseState): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'Medar',
      data: state,
    },
    null,
    2
  );
}

export function importDatabaseBackup(jsonText: string): AppDatabaseState | null {
  try {
    const parsed = JSON.parse(jsonText) as { data?: Partial<AppDatabaseState> } | Partial<AppDatabaseState>;
    const payload =
      parsed && typeof parsed === 'object' && 'data' in parsed && parsed.data
        ? parsed.data
        : (parsed as Partial<AppDatabaseState>);

    if (!payload || typeof payload !== 'object' || !payload.progress) {
      return null;
    }
    const migrated = migrateDatabase(payload);
    saveDatabaseState(migrated);
    return migrated;
  } catch {
    return null;
  }
}
