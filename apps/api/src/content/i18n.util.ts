// Picks the best translation for a language with fallback chain: lang -> en -> first.
export function pick<T extends { lang?: string }>(
  items: T[] | null | undefined,
  lang?: string,
): T | null {
  if (!items || items.length === 0) return null;
  const l = (lang ?? 'en').toLowerCase();
  return (
    items.find((i) => i.lang?.toLowerCase() === l) ??
    items.find((i) => i.lang?.toLowerCase() === 'en') ??
    items[0] ??
    null
  );
}

export function pickJson(json: any, lang?: string): any {
  if (!json || typeof json !== 'object') return json;
  const l = (lang ?? 'en').toLowerCase();
  return json[l] ?? json.en ?? Object.values(json)[0] ?? json;
}
