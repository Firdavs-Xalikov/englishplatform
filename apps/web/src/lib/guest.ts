/**
 * Guest learning progress — stored in localStorage until the visitor
 * registers, then synced to their account via POST /progress/sync-guest.
 */

export interface GuestLesson {
  lessonId: string;
  score: number;
  completedAt: string;
}
export interface GuestMistake {
  question: string;
  userAnswer?: string;
  correctAnswer?: string;
  explanation?: string;
  relatedLessonId?: string;
}
export interface GuestMastery {
  topicKey: string;
  topicType: string;
  correct: number;
  incorrect: number;
  attempts: number;
}

export interface GuestState {
  level: string | null;
  xp: number;
  coins: number;
  lessons: GuestLesson[];
  mistakes: GuestMistake[];
  mastery: GuestMastery[];
  dictionary: string[];
  durationMinutes: number;
  interests: string[];
  synced: boolean;
}

const KEY = 'ushd_guest';

const EMPTY: GuestState = {
  level: null,
  xp: 0,
  coins: 0,
  lessons: [],
  mistakes: [],
  mastery: [],
  dictionary: [],
  durationMinutes: 10,
  interests: [],
  synced: false,
};

export function getGuest(): GuestState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    return { ...EMPTY };
  }
}

export function saveGuest(patch: Partial<GuestState>) {
  const next = { ...getGuest(), ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function isGuest(): boolean {
  return !localStorage.getItem('ushd_token');
}

export function getGuestLevel(): string | null {
  return getGuest().level;
}

/** Record a completed guest lesson attempt (score already graded server-side). */
export function recordGuestLesson(lessonId: string, score: number, xp: number, coins: number) {
  const g = getGuest();
  const exists = g.lessons.some((l) => l.lessonId === lessonId);
  saveGuest({
    lessons: exists
      ? g.lessons.map((l) => (l.lessonId === lessonId ? { ...l, score } : l))
      : [...g.lessons, { lessonId, score, completedAt: new Date().toISOString() }],
    xp: g.xp + xp,
    coins: g.coins + coins,
  });
}

/** Update a guest mastery bucket with one evidence unit. */
export function recordGuestMastery(topicKey: string, topicType: string, correct: boolean) {
  const g = getGuest();
  const i = g.mastery.findIndex((m) => m.topicKey === topicKey);
  const next = [...g.mastery];
  if (i >= 0) {
    const m = { ...next[i] };
    m.attempts += 1;
    if (correct) m.correct += 1; else m.incorrect += 1;
    next[i] = m;
  } else {
    next.push({ topicKey, topicType, correct: correct ? 1 : 0, incorrect: correct ? 0 : 1, attempts: 1 });
  }
  saveGuest({ mastery: next });
}

export function recordGuestMistake(m: GuestMistake) {
  const g = getGuest();
  saveGuest({ mistakes: [...g.mistakes.slice(-499), m] });
}

export function clearGuest() {
  localStorage.removeItem(KEY);
}

/** Snapshot sent to POST /progress/sync-guest on registration. */
export function guestSnapshot() {
  const g = getGuest();
  return {
    level: g.level,
    xp: g.xp,
    coins: g.coins,
    lessons: g.lessons.map((l) => ({ lessonId: l.lessonId, score: l.score })),
    mistakes: g.mistakes,
    mastery: g.mastery,
    dictionary: g.dictionary,
  };
}
