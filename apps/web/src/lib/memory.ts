/** Vocabulary.memoryHint is stored as JSON {en,ru,uz}; pick the UI language. */
export function memoryHintText(raw: string | null | undefined, lang: string): string | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'string') return parsed;
    const l = (lang ?? 'en').toLowerCase();
    return parsed[l] ?? parsed.en ?? Object.values(parsed)[0] ?? null;
  } catch {
    return raw;
  }
}
