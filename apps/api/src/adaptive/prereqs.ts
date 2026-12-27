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
  // A2+
  'past-continuous': ['past-simple'],
  'future-forms': ['present-simple'],
  'present-perfect': ['past-simple'],
  'modal-verbs': ['present-simple'],
  comparatives: ['present-simple'],
  'countable-uncountable': ['articles', 'plural-nouns'],
  'first-conditional': ['present-simple'],
  'second-conditional': ['first-conditional'],
  'passive-voice': ['past-simple', 'present-simple'],
  'reported-speech': ['past-simple'],
  'relative-clauses': ['present-simple'],
  'used-to-would': ['past-simple'],
  // B2+
  'third-conditional': ['second-conditional'],
  'mixed-conditionals': ['third-conditional'],
  inversion: ['third-conditional'],
  'participle-clauses': ['present-continuous', 'passive-voice'],
  'cleft-sentences': ['relative-clauses', 'present-simple'],
  'wish-if-only': ['second-conditional', 'third-conditional'],
  // C1+
  subjunctive: ['reported-speech', 'present-simple'],
  nominalization: ['passive-voice'],
  'ellipsis-substitution': ['reported-speech'],
  'discourse-markers': ['relative-clauses'],
  'passive-causative': ['passive-voice'],
  // C2
  'formal-inversion': ['inversion', 'third-conditional'],
  'aspect-nuance': ['future-forms', 'present-perfect'],
  'hedging-politeness': ['modal-verbs', 'discourse-markers'],
};

export function prerequisitesOf(topic: {
  slug: string;
  prerequisiteSlugs?: string[];
}): string[] {
  return topic.prerequisiteSlugs?.length
    ? topic.prerequisiteSlugs
    : (PREREQUISITES[topic.slug] ?? []);
}

// A1 extension topics (seeded with the expanded beginner curriculum)
Object.assign(PREREQUISITES, {
  'object-pronouns': ['subject-pronouns'],
  contractions: ['verb-to-be', 'present-simple'],
  possessives: ['subject-pronouns'],
  'some-any': ['articles'],
  'much-many': ['articles', 'countable-uncountable'],
  demonstratives: ['articles', 'plural-nouns'],
  'going-to': ['present-simple'],
  should: ['can-cannot', 'present-simple'],
  'comparatives-superlatives': ['present-simple'],
  imperatives: ['present-simple'],
  conjunctions: ['present-simple'],
});
