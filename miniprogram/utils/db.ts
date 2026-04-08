import { CardState, DailyRecord, UserSettings, SessionStats } from "../data/types";
import { createNewCardState } from "../data/sm2";

// --- Storage Keys ---
const KEYS = {
  cardStates: "deyu_cardStates",
  dailyRecords: "deyu_dailyRecords",
  settings: "deyu_settings",
  sessionStats: "deyu_sessionStats",
} as const;

// --- Card States ---

export function getCardState(wordId: string): CardState | undefined {
  const all = getAllCardStates();
  return all.find((s) => s.wordId === wordId);
}

export function getAllCardStates(): CardState[] {
  try {
    const raw = wx.getStorageSync(KEYS.cardStates);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCardState(state: CardState): void {
  const all = getAllCardStates();
  const idx = all.findIndex((s) => s.wordId === state.wordId);
  if (idx >= 0) {
    all[idx] = state;
  } else {
    all.push(state);
  }
  wx.setStorageSync(KEYS.cardStates, JSON.stringify(all));
}

export function saveAllCardStates(states: CardState[]): void {
  wx.setStorageSync(KEYS.cardStates, JSON.stringify(states));
}

export function initCardState(wordId: string): CardState {
  const existing = getCardState(wordId);
  if (existing) return existing;
  const state = createNewCardState(wordId);
  saveCardState(state);
  return state;
}

// --- Daily Records ---

export function getDailyRecord(date: string): DailyRecord | undefined {
  const all = getAllDailyRecords();
  return all.find((r) => r.date === date);
}

export function saveDailyRecord(record: DailyRecord): void {
  const all = getAllDailyRecords();
  const idx = all.findIndex((r) => r.date === record.date);
  if (idx >= 0) {
    all[idx] = record;
  } else {
    all.push(record);
  }
  wx.setStorageSync(KEYS.dailyRecords, JSON.stringify(all));
}

export function getAllDailyRecords(): DailyRecord[] {
  try {
    const raw = wx.getStorageSync(KEYS.dailyRecords);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// --- Settings ---

const DEFAULT_SETTINGS: UserSettings = {
  dailyNewWords: 10,
  dailyGoal: 30,
};

export function getSettings(): UserSettings {
  try {
    const raw = wx.getStorageSync(KEYS.settings);
    return raw ? JSON.parse(raw) : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {
  wx.setStorageSync(KEYS.settings, JSON.stringify(settings));
}

// --- Streak Calculation ---

export function getStreak(): number {
  const records = getAllDailyRecords();
  if (records.length === 0) return 0;

  const dates = records
    .map((r) => r.date)
    .sort()
    .reverse();

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  // streak 必须包含今天或昨天
  if (dates[0] !== today && dates[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 0; i < dates.length - 1; i++) {
    const current = new Date(dates[i]);
    const prev = new Date(dates[i + 1]);
    const diff = (current.getTime() - prev.getTime()) / 86400000;
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

// --- Session Stats ---

export function getSessionStats(date: string): SessionStats | undefined {
  const all = getAllSessionStats();
  return all.find((s) => s.date === date);
}

export function getAllSessionStats(): SessionStats[] {
  try {
    const raw = wx.getStorageSync(KEYS.sessionStats);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function updateSessionStats(date: string, correct: boolean): void {
  const all = getAllSessionStats();
  const existing = all.find((s) => s.date === date);
  if (existing) {
    existing.totalStudied += 1;
    if (correct) {
      existing.correct += 1;
    } else {
      existing.wrong += 1;
    }
  } else {
    all.push({
      date,
      totalStudied: 1,
      correct: correct ? 1 : 0,
      wrong: correct ? 0 : 1,
    });
  }
  wx.setStorageSync(KEYS.sessionStats, JSON.stringify(all));
}

// --- Utility ---

export function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}
