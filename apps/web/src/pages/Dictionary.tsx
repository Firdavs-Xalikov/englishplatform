import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { memoryHintText } from '../lib/memory';
import { Volume2, BookMarked, Lightbulb } from 'lucide-react';

const STATUSES = ['NEW', 'LEARNING', 'DIFFICULT', 'REVIEWING', 'MASTERED'] as const;

function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export function Dictionary() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const { data: words, isLoading } = useQuery({
    queryKey: ['dictionary'],
    queryFn: async () => (await api.get('/progress/dictionary')).data,
  });

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: any) => api.post(`/progress/dictionary/${id}/status`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dictionary'] }),
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  const statusBadge = (s: string) => {
    const map: Record<string, string> = {
      NEW: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
      LEARNING: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
      DIFFICULT: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
      REVIEWING: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
      MASTERED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    };
    return <span className={`badge ${map[s] ?? map.NEW}`}>{t(`dictionary.${s.toLowerCase()}`)}</span>;
  };

  // meaningful stats: encountered vs retained are different metrics
  const stats = {
    total: words?.length ?? 0,
    learning: words?.filter((w: any) => ['NEW', 'LEARNING', 'REVIEWING'].includes(w.status)).length ?? 0,
    retained: words?.filter((w: any) => w.status === 'MASTERED').length ?? 0,
    difficult: words?.filter((w: any) => w.status === 'DIFFICULT').length ?? 0,
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-1">{t('dictionary.title')}</h1>
      <p className="text-slate-500 mb-4">{t('dictionary.subtitle')}</p>

      {stats.total > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="card p-3 text-center"><div className="text-xl font-black">{stats.total}</div><div className="text-xs text-slate-500">{t('dictionary.statTotal')}</div></div>
          <div className="card p-3 text-center"><div className="text-xl font-black text-sky-600">{stats.learning}</div><div className="text-xs text-slate-500">{t('dictionary.statLearning')}</div></div>
          <div className="card p-3 text-center"><div className="text-xl font-black text-emerald-600">{stats.retained}</div><div className="text-xs text-slate-500">{t('dictionary.statRetained')}</div></div>
          <div className="card p-3 text-center"><div className="text-xl font-black text-rose-500">{stats.difficult}</div><div className="text-xs text-slate-500">{t('dictionary.statDifficult')}</div></div>
        </div>
      )}

      {(!words || words.length === 0) ? (
        <div className="card p-10 text-center text-slate-400">
          <BookMarked className="mx-auto mb-2" size={32} />
          {t('dictionary.empty')}
        </div>
      ) : (
        <div className="space-y-3">
          {words.map((w: any) => {
            const hint = memoryHintText(w.memoryHint, i18n.language);
            return (
              <div key={w.id} className="card p-4">
                <div className="flex items-center gap-4">
                  <button onClick={() => speak(w.word)} className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 flex items-center justify-center shrink-0" aria-label={t('vocabPage.listen')}>
                    <Volume2 size={18} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold">{w.word} <span className="text-sm text-slate-400 font-normal">{w.ipa}</span></div>
                    <div className="text-sm text-primary-700 dark:text-primary-300">{w.translation}</div>
                    {w.example && <div className="text-xs text-slate-500 italic">{w.example}</div>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {statusBadge(w.status)}
                    <select
                      className="input !w-auto !py-1 !px-2 text-xs"
                      value={w.status}
                      onChange={(e) => setStatus.mutate({ id: w.vocabularyId, status: e.target.value })}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{t(`dictionary.${s.toLowerCase()}`)}</option>
                      ))}
                    </select>
                  </div>
                </div>
                {hint && (
                  <div className="mt-2 ml-14 text-xs text-amber-700 dark:text-amber-300 flex gap-1.5">
                    <Lightbulb size={13} className="shrink-0 mt-0.5" />
                    <span>{hint}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
