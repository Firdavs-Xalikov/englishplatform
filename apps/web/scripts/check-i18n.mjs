#!/usr/bin/env node
// i18n coverage check:
//  1. en/ru/uz must have identical key sets.
//  2. every literal t('key') used in src must exist in en.
// Usage: node scripts/check-i18n.mjs   (run from apps/web)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOCALES = ['en', 'ru', 'uz'];

function loadLocale(file) {
  let text = readFileSync(file, 'utf8');
  const expr = text.replace(/export\s+default/, 'return');
  // eslint-disable-next-line no-new-func
  return new Function(expr)();
}

function flatten(obj, prefix = '', out = new Set()) {
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') flatten(v, path, out);
    else out.add(path);
  }
  return out;
}

const localeKeys = {};
for (const l of LOCALES) {
  localeKeys[l] = flatten(loadLocale(join(root, 'src/i18n', `${l}.ts`)));
  console.log(`${l}: ${localeKeys[l].size} keys`);
}

let failures = 0;
const en = localeKeys.en;
for (const l of ['ru', 'uz']) {
  const missing = [...en].filter((k) => !localeKeys[l].has(k));
  const extra = [...localeKeys[l]].filter((k) => !en.has(k));
  if (missing.length) { console.error(`✗ ${l}: missing ${missing.length} keys:`, missing.slice(0, 30)); failures += missing.length; }
  if (extra.length) { console.error(`✗ ${l}: extra ${extra.length} keys:`, extra.slice(0, 30)); failures += extra.length; }
}
if (!failures) console.log('✓ locale key parity OK');

function* walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(tsx?|jsx?)$/.test(f)) yield p;
  }
}
const used = new Set();
const tCall = /\bt\(\s*['"`]([a-zA-Z0-9_.]+)['"`]/g;
for (const file of walk(join(root, 'src'))) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(tCall)) used.add(m[1]);
}
const missingInEn = [...used].filter((k) => !en.has(k));
if (missingInEn.length) {
  console.error(`✗ ${missingInEn.length} t() keys missing from en.ts:`);
  for (const k of missingInEn) console.error('   ', k);
  failures += missingInEn.length;
} else {
  console.log(`✓ all ${used.size} literal t() keys exist in en.ts`);
}

process.exit(failures ? 1 : 0);
