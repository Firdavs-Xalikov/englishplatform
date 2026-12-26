import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Compass, CheckCircle2, Lightbulb } from 'lucide-react';

export function Discover() {
  const { t, i18n } = useTranslation();
  const [category, setCategory] = useState('');
  const qc = useQueryClient();

  const { data: facts, isLoading } = useQuery({
    queryKey: ['facts', i18n.language, category],
    queryFn: async () => (await api.get('/content/facts', { params: { category: category || undefined } })).data,
  });
  const { data: readIds } = useQuery({
    queryKey: ['facts-read'],
    queryFn: async () => (await api.get('/facts/me/read')).data,
  });
  const readSet = new Set((readIds ?? []).map((r: any) => r.factId));

  const markRead = useMutation({
    mutationFn: async (factId: string) => api.post(`/facts/${factId}/read`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['facts-read'] }),
  });

  const categories: string[] = [...new Set<string>((facts ?? []).map((f: any) => String(f.category)))];

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-1">{t('discover.title')}</h1>
      <p className="text-slate-500 mb-6">{t('discover.subtitle')}</p>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setCategory('')} className={`badge px-3 py-1.5 ${!category ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>{t('common.all')}</button>
        {categories.map((c: string) => (
          <button key={c} onClick={() => setCategory(c)} className={`badge px-3 py-1.5 capitalize ${category === c ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>{c}</button>
        ))}
      </div>

      {isLoading ? <div className="text-center py-20 text-slate-400">{t('common.loading')}</div> : (
        <div className="space-y-4">
          {(facts ?? []).map((f: any) => (
            <div key={f.id} className="card p-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 flex items-center justify-center shrink-0">
                  <Compass size={22} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-lg">{f.title}</h3>
                    {readSet.has(f.id) && <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"><CheckCircle2 size={12} /> {t('discover.read')}</span>}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 mt-2">{f.text}</p>

                  {(f.vocab ?? []).length > 0 && (
                    <div className="mt-3">
                      <div className="text-xs font-bold uppercase text-slate-400 mb-1 flex items-center gap-1"><Lightbulb size={12} /> {t('discover.newWords')}</div>
                      <div className="flex flex-wrap gap-2">
                        {f.vocab.map((v: any, i: number) => (
                          <span key={i} className="badge bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300">{v.word} — {v.translation}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {f.question && (
                    <div className="mt-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 p-3 text-sm">
                      <b>{t('discover.question')}:</b> {f.question}
                      <details className="mt-1"><summary className="cursor-pointer text-primary-600 font-medium">{t('common.check')}</summary><span className="text-emerald-600 font-semibold"> {f.answer}</span></details>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-slate-400">{t('discover.source')}: {f.source}</span>
                    {!readSet.has(f.id) && (
                      <button onClick={() => markRead.mutate(f.id)} className="btn-secondary !py-1.5 !px-3 text-sm">{t('discover.markRead')}</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
