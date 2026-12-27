/**
 * Prerequisite graph for grammar topics (slug -> prerequisite slugs).
 * Used by the adaptive engine to detect missing foundational knowledge
 * without forcing students to restart earlier levels.
 * Stored per-topic in GrammarTopic.prerequisiteSlugs when seeded; this map is
 * the fallback for topics without explicit data.
 */
export const PREREQUISITES: Record<string, string[]> = {
  'subject-pronouns': [],
  'verb-to-be': ['subject-pronouns'],
  articles: ['verb-to-be', 'subject-pronouns'],
  'plural-nouns': ['articles'],
  'have-has': ['subject-pronouns', 'verb-to-be'],
  'present-simple': ['verb-to-be', 'subject-pronouns'],
  'present-continuous': ['present-simple', 'verb-to-be'],
  'past-simple': ['present-simple'],
  'can-cannot': ['verb-to-be'],
  'there-is-are': ['verb-to-be', 'articles'],
  'prepositions-place': ['articles'],
  'prepositions-time': [],
  'question-words': ['verb-to-be', 'present-simple'],
  'adverbs-frequency': ['present-simple'],
  // A2+ (framework — content under development)
  'past-continuous': ['past-simple'],
  'future-forms': ['present-simple'],
  'present-perfect': ['past-simple'],
  'modal-verbs': ['present-simple'],
  'first-conditional': ['present-simple'],
  'second-conditional': ['first-conditional'],
  'passive-voice': ['past-simple', 'present-simple'],
  'reported-speech': ['past-simple'],
  'relative-clauses': ['present-simple'],
  'third-conditional': ['second-conditional'],
  'mixed-conditionals': ['third-conditional'],
  inversion: ['third-conditional'],
};

export function prerequisitesOf(topic: {
  slug: string;
  prerequisiteSlugs?: string[];
}): string[] {
  return topic.prerequisiteSlugs?.length
    ? topic.prerequisiteSlugs
    : (PREREQUISITES[topic.slug] ?? []);
}
