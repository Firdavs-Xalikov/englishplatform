import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Volume2, BookMarked } from 'lucide-react';

function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export function Dictionary() {
  const { t } = useTranslation();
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
      LEARNING: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
      DIFFICULT: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
      MASTERED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    };
    return <span className={`badge ${map[s] ?? map.LEARNING}`}>{t(`dictionary.${s.toLowerCase()}`)}</span>;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-1">{t('dictionary.title')}</h1>
      <p className="text-slate-500 mb-8">{t('dictionary.subtitle')}</p>

      {(!words || words.length === 0) ? (
        <div className="card p-10 text-center text-slate-400">
          <BookMarked className="mx-auto mb-2" size={32} />
          {t('dictionary.empty')}
        </div>
      ) : (
        <div className="space-y-3">
          {words.map((w: any) => (
            <div key={w.id} className="card p-4 flex items-center gap-4">
              <button onClick={() => speak(w.word)} className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 flex items-center justify-center shrink-0" aria-label={t('vocabPage.listen')}>
                <Volume2 size={18} />
              </button>
              <div className="flex-1 min-w-0">
                <div className="font-bold">{w.word} <span className="text-sm text-slate-400 font-normal">{w.ipa}</span></div>
                <div className="text-sm text-primary-700 dark:text-primary-300">{w.translation}</div>
                {w.example && <div className="text-xs text-slate-500 italic">{w.example}</div>}
              </div>
              <div className="flex items-center gap-2">
                {statusBadge(w.status)}
                <select
                  className="input !w-auto !py-1 !px-2 text-xs"
                  value={w.status}
                  onChange={(e) => setStatus.mutate({ id: w.vocabularyId, status: e.target.value })}
                >
                  <option value="LEARNING">{t('dictionary.learning')}</option>
                  <option value="DIFFICULT">{t('dictionary.difficult')}</option>
                  <option value="MASTERED">{t('dictionary.mastered')}</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
