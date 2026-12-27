/**
 * USHD Knowledge Mastery — scoring model (internal indicator, not CEFR).
 *
 * score = round( accuracy * evidenceFactor * 100 )
 *   accuracy       = correct / (correct + incorrect)          (0 when no evidence)
 *   evidenceFactor = min(1, attempts / EVIDENCE_TARGET)
 *
 * Rationale: a single lucky answer must not produce high mastery. Full credit
 * requires ~EVIDENCE_TARGET graded attempts at high accuracy, so mastery grows
 * gradually with repeated, independent evidence. Speed is never measured.
 *
 * Categories (USHD-internal bands):
 *   0-19   NOT_LEARNED   — little or no reliable evidence
 *   20-39  BEGINNER      — some evidence, mostly incorrect
 *   40-59  DEVELOPING    — roughly half correct
 *   60-79  IMPROVING     — mostly correct
 *   80-94  MASTERED      — consistently correct
 *   95-100 EXCELLENT     — near-perfect across many attempts
 */

export const MASTERY_EVIDENCE_TARGET = 6;

export type MasteryCategory =
  | 'NOT_LEARNED'
  | 'BEGINNER'
  | 'DEVELOPING'
  | 'IMPROVING'
  | 'MASTERED'
  | 'EXCELLENT';

export const MASTERY_BANDS: { min: number; category: MasteryCategory }[] = [
  { min: 95, category: 'EXCELLENT' },
  { min: 80, category: 'MASTERED' },
  { min: 60, category: 'IMPROVING' },
  { min: 40, category: 'DEVELOPING' },
  { min: 20, category: 'BEGINNER' },
  { min: 0, category: 'NOT_LEARNED' },
];

export function masteryScore(
  correct: number,
  incorrect: number,
  attempts: number,
): number {
  const evidence = correct + incorrect;
  if (evidence === 0 || attempts === 0) return 0;
  const accuracy = correct / evidence;
  const confidence = Math.min(1, attempts / MASTERY_EVIDENCE_TARGET);
  return Math.round(accuracy * confidence * 100);
}

export function masteryCategory(score: number): MasteryCategory {
  for (const band of MASTERY_BANDS) {
    if (score >= band.min) return band.category;
  }
  return 'NOT_LEARNED';
}

/** Map an exercise type to a skill topic key. */
export function skillKeyForExercise(type: string): string {
  switch (type) {
    case 'LISTEN_CHOOSE':
    case 'LISTEN_TYPE':
      return 'skill:listening';
    case 'FREE_TEXT':
      return 'skill:writing';
    case 'ORDER_WORDS':
      return 'skill:sentence-building';
    case 'MATCH_PAIRS':
      return 'skill:vocabulary';
    default:
      return 'skill:general';
  }
}

export const SKILL_LABELS: Record<string, string> = {
  'skill:listening': 'Listening',
  'skill:speaking': 'Speaking',
  'skill:reading': 'Reading',
  'skill:writing': 'Writing',
  'skill:sentence-building': 'Sentence Building',
  'skill:vocabulary': 'Vocabulary',
  'skill:general': 'General Practice',
};
