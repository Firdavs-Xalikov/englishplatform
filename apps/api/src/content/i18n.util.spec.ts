import { pick, pickJson } from './i18n.util';

describe('pick', () => {
  const items = [
    { lang: 'en', title: 'Hello' },
    { lang: 'ru', title: 'Привет' },
    { lang: 'uz', title: 'Salom' },
  ];

  it('returns matching language', () => {
    expect(pick(items, 'ru')?.title).toBe('Привет');
    expect(pick(items, 'UZ')?.title).toBe('Salom');
  });

  it('falls back to en then first item', () => {
    expect(pick(items, 'de')?.title).toBe('Hello');
    expect(pick([{ lang: 'ru', title: 'Только' }], 'en')?.title).toBe('Только');
  });

  it('handles empty input', () => {
    expect(pick([], 'en')).toBeNull();
    expect(pick(null, 'en')).toBeNull();
  });
});

describe('pickJson', () => {
  it('picks nested language key', () => {
    expect(pickJson({ en: 'A', ru: 'Б' }, 'ru')).toBe('Б');
    expect(pickJson({ en: 'A', ru: 'Б' }, 'de')).toBe('A');
  });

  it('passes through non-objects', () => {
    expect(pickJson('plain', 'ru')).toBe('plain');
    expect(pickJson(null, 'en')).toBeNull();
  });
});
