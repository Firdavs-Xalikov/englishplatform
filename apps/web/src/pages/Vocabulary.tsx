import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { memoryHintText } from '../lib/memory';
import { Volume2, BookmarkPlus, Search, Check, BookMarked, RotateCcw, Lightbulb } from 'lucide-react';

function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export function Vocabulary() {
  const { t, i18n } = useTranslation();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const qc = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ['vocab-categories'],
    queryFn: async () => (await api.get('/content/vocabulary/categories')).data,
  });
  const { data: words, isLoading } = useQuery({
    queryKey: ['vocabulary', q, category, i18n.language],
    queryFn: async () =>
      (await api.get('/content/vocabulary', { params: { q: q || undefined, category: category || undefined, limit: 200 } })).data,
  });
  const { data: dict } = useQuery({
    queryKey: ['dictionary'],
    queryFn: async () => (await api.get('/progress/dictionary')).data,
  });
  const dictIds = new Set((dict ?? []).map((d: any) => d.vocabularyId));

  const addWord = useMutation({
    mutationFn: async (vocabularyId: string) => api.post('/progress/dictionary', { vocabularyId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dictionary'] }),
  });

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold">{t('vocabPage.title')}</h1>
          <p className="text-slate-500">{t('vocabPage.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dictionary" className="badge bg-slate-100 dark:bg-slate-700 px-3 py-2 text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-slate-200 dark:hover:bg-slate-600">
            <BookMarked size={14} /> {t('nav.dictionary')}
          </Link>
          <Link to="/review" className="badge bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 px-3 py-2 text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-rose-100">
            <RotateCcw size={14} /> {t('review.title')}
          </Link>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-9" placeholder={t('vocabPage.searchPlaceholder')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input md:!w-56" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">{t('vocabPage.categories')}: {t('common.all')}</option>
          {(categories ?? []).map((c: any) => (
            <option key={c.category} value={c.category}>{c.category} ({c.count})</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(words ?? []).map((w: any) => (
            <div key={w.id} className="card p-4 flex items-start gap-3">
              <button onClick={() => speak(w.word)} className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 flex items-center justify-center shrink-0 hover:bg-primary-200" aria-label={t('vocabPage.listen')}>
                <Volume2 size={16} />
              </button>
              <div className="flex-1 min-w-0">
                <div className="font-bold">{w.word} {w.ipa && <span className="text-xs text-slate-400 font-normal">{w.ipa}</span>}</div>
                <div className="text-sm text-primary-700 dark:text-primary-300 font-medium">{w.translation}</div>
                {w.example && <div className="text-xs text-slate-500 mt-1 italic">{w.example}</div>}
                {(() => {
                  const hint = memoryHintText(w.memoryHint, i18n.language);
                  return hint ? (
                    <div className="text-xs text-amber-700 dark:text-amber-300 mt-1.5 flex gap-1.5">
                      <Lightbulb size={13} className="shrink-0 mt-0.5" />
                      <span>{hint}</span>
                    </div>
                  ) : null;
                })()}
              </div>
              <button
                onClick={() => addWord.mutate(w.id)}
                disabled={dictIds.has(w.id)}
                className={`shrink-0 p-2 rounded-lg transition ${dictIds.has(w.id) ? 'text-emerald-500' : 'text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30'}`}
                title={t('vocabPage.addToDictionary')}
              >
                {dictIds.has(w.id) ? <Check size={16} /> : <BookmarkPlus size={16} />}
              </button>
            </div>
          ))}
        </div>
      )}
      {!isLoading && (words ?? []).length === 0 && (
        <div className="text-center py-20 text-slate-400">{t('common.search')}</div>
      )}
    </div>
  );
}
