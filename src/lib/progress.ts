import type { SavedExpression, QuizAttempt } from '../types';
import type { SessionHistoryItem } from '../components/StudentProfile';
import type { SurveyResult } from '../components/OnboardingSurveyModal';

export interface DailyQuestProgress {
  date: string;
  xp: number;
  lessons: number;
  world: number;
}

export interface CoreProgress {
  version: 2;
  xp: number;
  completedTopicIds: string[];
  history: SessionHistoryItem[];
  quizHistory: QuizAttempt[];
  savedExpressions: SavedExpression[];
  surveyData: SurveyResult | null;
  proDemo: boolean;
  activityDates: string[];
  daily: DailyQuestProgress;
  updatedAt: string;
}

export interface ProgressSnapshot extends CoreProgress {
  extras: Record<string, string>;
}

export type SyncStatus = 'local' | 'syncing' | 'saving' | 'saved' | 'error';

export const STATE_STORAGE_KEY = 'speaksharp_state_v2';

const CORE_KEYS = [
  STATE_STORAGE_KEY,
  'speaksharp_user',
  'speaksharp_cloud_user',
  'speaksharp_session_token',
  'speaksharp_xp',
  'speaksharp_completed',
  'speaksharp_history',
  'speaksharp_quiz_history_v1',
  'speaksharp_saved_expressions_v1',
  'speaksharp_survey',
  'speaksharp_pro_demo_v1',
  'speaksharp_activity_dates_v1',
  'speaksharp_daily_quests_v1',
  'ai_debate_buddy_gemini_key',
  'ai_debate_buddy_gemini_key_session',
];

const RESERVED_KEYS = new Set(CORE_KEYS);

export function todayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function freshDaily(date: Date = new Date()): DailyQuestProgress {
  return { date: todayKey(date), xp: 0, lessons: 0, world: 0 };
}

export function normalizeDaily(daily: Partial<DailyQuestProgress> | null | undefined): DailyQuestProgress {
  const today = todayKey();
  if (!daily || daily.date !== today) return freshDaily();
  return {
    date: today,
    xp: Math.max(0, Number(daily.xp) || 0),
    lessons: Math.max(0, Number(daily.lessons) || 0),
    world: Math.max(0, Number(daily.world) || 0),
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function loadLocalProgress(): CoreProgress {
  const now = new Date();
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return normalizeCore(parsed, false);
    }
  } catch {
    // fall through to legacy migration
  }

  // Migration from the previous localStorage-only version.
  const legacyHistory = asArray<SessionHistoryItem>(readJson('speaksharp_history', []));
  const legacyCompleted = asArray<string>(readJson('speaksharp_completed', []));
  const legacyXp = Number(readJson<number | string>('speaksharp_xp', 0)) || 0;
  // The old app seeded 120 XP for everybody; treat that as empty if there is no real activity.
  const xp = legacyXp === 120 && legacyHistory.length === 0 && legacyCompleted.length === 0 ? 0 : legacyXp;

  return normalizeCore(
    {
      version: 2,
      xp,
      completedTopicIds: legacyCompleted,
      history: legacyHistory,
      quizHistory: asArray<QuizAttempt>(readJson('speaksharp_quiz_history_v1', [])),
      savedExpressions: asArray<SavedExpression>(readJson('speaksharp_saved_expressions_v1', [])),
      surveyData: readJson<SurveyResult | null>('speaksharp_survey', null),
      proDemo: readJson<boolean>('speaksharp_pro_demo_v1', false) === true,
      activityDates: asArray<string>(readJson('speaksharp_activity_dates_v1', [])),
      daily: readJson<DailyQuestProgress | null>('speaksharp_daily_quests_v1', null),
      updatedAt: now.toISOString(),
    },
    true
  );
}

export function normalizeCore(input: any, freshDailyIfMissing = false): CoreProgress {
  const now = new Date();
  const safe = input && typeof input === 'object' ? input : {};
  const daily =
    safe.daily && typeof safe.daily === 'object'
      ? normalizeDaily(safe.daily)
      : freshDailyIfMissing
      ? freshDaily(now)
      : freshDaily(now);
  return {
    version: 2,
    xp: Math.max(0, Number(safe.xp) || 0),
    completedTopicIds: Array.from(new Set(asArray<string>(safe.completedTopicIds).filter((x) => typeof x === 'string'))),
    history: asArray<SessionHistoryItem>(safe.history),
    quizHistory: asArray<QuizAttempt>(safe.quizHistory),
    savedExpressions: asArray<SavedExpression>(safe.savedExpressions),
    surveyData: safe.surveyData && typeof safe.surveyData === 'object' ? (safe.surveyData as SurveyResult) : null,
    proDemo: safe.proDemo === true,
    activityDates: Array.from(new Set(asArray<string>(safe.activityDates).filter((x) => typeof x === 'string'))).sort(),
    daily,
    updatedAt: typeof safe.updatedAt === 'string' ? safe.updatedAt : now.toISOString(),
  };
}

export function computeStreak(activityDates: string[], now: Date = new Date()): number {
  const set = new Set(activityDates);
  if (set.size === 0) return 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!set.has(todayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(todayKey(cursor))) return 0;
  }
  let streak = 0;
  while (set.has(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function addActivityDate(dates: string[], now: Date = new Date()): string[] {
  const today = todayKey(now);
  if (dates.includes(today)) return dates;
  return [...dates, today].sort().slice(-400);
}

/** All extra SpeakSharp browser keys (3D progress, chests, shop, etc.) are synced as-is. */
export function collectExtraKeys(): Record<string, string> {
  const extras: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith('speaksharp_') || RESERVED_KEYS.has(key)) continue;
      const value = localStorage.getItem(key);
      if (typeof value === 'string') extras[key] = value;
    }
  } catch {
    // ignore storage access errors
  }
  return extras;
}

export function applyExtraKeys(extras: Record<string, string> | null | undefined) {
  try {
    const incoming = extras && typeof extras === 'object' ? extras : {};
    const stale: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith('speaksharp_') || RESERVED_KEYS.has(key)) continue;
      if (!(key in incoming)) stale.push(key);
    }
    stale.forEach((key) => localStorage.removeItem(key));
    Object.entries(incoming).forEach(([key, value]) => {
      if (!key.startsWith('speaksharp_') || RESERVED_KEYS.has(key)) return;
      if (typeof value === 'string') localStorage.setItem(key, value);
    });
  } catch {
    // ignore storage access errors
  }
}

export function persistLocalCore(core: CoreProgress) {
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(core));
  } catch {
    // ignore quota errors
  }
}

export function buildSnapshot(core: CoreProgress): ProgressSnapshot {
  return { ...core, version: 2, extras: collectExtraKeys() };
}

export function parseRemoteSnapshot(raw: any): ProgressSnapshot | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const normalized = normalizeCore(raw, false);
  return { ...normalized, extras: raw.extras && typeof raw.extras === 'object' ? raw.extras : {} };
}

export function formatRelativeTime(date: Date | null): string {
  if (!date) return '';
  const diff = Math.max(0, Date.now() - date.getTime());
  if (diff < 10000) return 'vừa xong';
  if (diff < 60000) return `${Math.floor(diff / 1000)} giây trước`;
  return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}
