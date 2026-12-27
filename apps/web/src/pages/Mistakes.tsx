import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { AlertCircle, Check } from 'lucide-react';

export function Mistakes() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const qc = useQueryClient();
  const { data: mistakes, isLoading } = useQuery({
    queryKey: ['mistakes'],
    queryFn: async () => (await api.get('/progress/mistakes')).data,
  });
  const resolve = useMutation({
    mutationFn: async (id: string) => api.post(`/progress/mistakes/${id}/resolve`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mistakes'] }),
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-1">{t('mistakes.title')}</h1>
      <p className="text-slate-500 mb-8">{t('mistakes.subtitle')}</p>

      {(!mistakes || mistakes.length === 0) ? (
        <div className="card p-10 text-center text-slate-400">
          <AlertCircle className="mx-auto mb-2" size={32} />
          {t('mistakes.empty')}
        </div>
      ) : (
        <div className="space-y-3">
          {mistakes.map((m: any) => (
            <div key={m.id} className="card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="text-xs font-bold uppercase text-slate-400 mb-1">{m.source}</div>
                  <div className="font-medium">{tryParse(m.question) ?? m.question}</div>
                  <div className="grid sm:grid-cols-2 gap-2 mt-2 text-sm">
                    <div className="rounded-lg bg-rose-50 dark:bg-rose-900/20 p-2">
                      <span className="text-rose-500 font-semibold">{t('mistakes.yourAnswer')}: </span>
                      {m.userAnswer ?? '—'}
                    </div>
                    <div className="rounded-lg bg-emerald-50 dark:bg-emerald-900/20 p-2">
                      <span className="text-emerald-600 font-semibold">{t('mistakes.correctAnswer')}: </span>
                      {m.correctAnswer ?? '—'}
                    </div>
                  </div>
                  {m.explanation && <p className="text-sm text-slate-500 mt-2">{t('mistakes.explanation')}: {typeof m.explanation === 'object' ? (m.explanation[lang] ?? m.explanation.en ?? '') : m.explanation}</p>}
                </div>
                <button onClick={() => resolve.mutate(m.id)} className="btn-secondary !py-1.5 !px-3 text-sm shrink-0">
                  <Check size={14} /> {t('mistakes.resolve')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function tryParse(s: string) {
  try { const o = JSON.parse(s); return o.text ?? o.en ?? o.word ?? s; } catch { return s; }
}
