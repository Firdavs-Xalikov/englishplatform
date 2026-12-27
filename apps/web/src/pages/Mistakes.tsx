import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { AlertCircle, Check, RotateCcw, Send } from 'lucide-react';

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
  const [retryId, setRetryId] = useState<string | null>(null);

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
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    onClick={() => setRetryId(retryId === m.id ? null : m.id)}
                    className="btn-secondary !py-1.5 !px-3 text-sm"
                  >
                    <RotateCcw size={14} /> {t('mistakes.retry')}
                  </button>
                  <button onClick={() => resolve.mutate(m.id)} className="btn-secondary !py-1.5 !px-3 text-sm">
                    <Check size={14} /> {t('mistakes.resolve')}
                  </button>
                </div>
              </div>
              {retryId === m.id && <RetryWidget mistakeId={m.id} lang={lang} onDone={() => { setRetryId(null); resolve.mutate(m.id); qc.invalidateQueries({ queryKey: ['mistakes'] }); }} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Inline re-attempt of the original exercise; auto-resolves on success. */
function RetryWidget({ mistakeId, lang, onDone }: { mistakeId: string; lang: string; onDone: () => void }) {
  const { t } = useTranslation();
  const [answer, setAnswer] = useState<any>(null);
  const [result, setResult] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['mistake-retry', mistakeId],
    queryFn: async () => (await api.get(`/progress/mistakes/${mistakeId}/retry`)).data,
  });

  if (isLoading) return <div className="mt-3 text-sm text-slate-400">{t('common.loading')}</div>;
  if (!data || data.kind !== 'EXERCISE') {
    return (
      <div className="mt-3 text-sm text-slate-500">
        {data?.lessonId ? (
          <a className="text-primary-600 font-semibold" href={`/lesson/${data.lessonId}`}>
            {t('mistakes.reviewInLesson')} →
          </a>
        ) : t('mistakes.noRetry')}
      </div>
    );
  }

  const ex = data.exercise;
  const p = ex.payload ?? {};
  const promptText = promptOf(ex.prompt, lang);
  const options: string[] =
    p.optionsByLang?.[lang] ?? p.optionsByLang?.en ?? p.options ?? null;

  const submit = async (val?: any) => {
    const a = val !== undefined ? val : answer;
    if (a == null || busy) return;
    setBusy(true);
    try {
      const r = await api.post('/progress/check', { exerciseId: ex.id, answer: a });
      setResult(r.data);
      if (r.data.correct) setTimeout(onDone, 1200);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 rounded-xl border border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/10 p-4">
      <div className="text-sm font-medium mb-3">{promptText}</div>
      {ex.type === 'TRUE_FALSE' ? (
        <div className="flex gap-2">
          {['true', 'false'].map((v) => (
            <button key={v} disabled={busy || result}
              onClick={() => { setAnswer(v); void submit(v); }}
              className={`badge px-4 py-1.5 ${answer === v ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'}`}>
              {v === 'true' ? t('common.true') : t('common.false')}
            </button>
          ))}
        </div>
      ) : options?.length ? (
        <div className="flex flex-wrap gap-2">
          {options.map((o: string, i: number) => (
            <button key={i} disabled={busy || result}
              onClick={() => { setAnswer(o); void submit(o); }}
              className={`badge px-4 py-1.5 ${answer === o ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'}`}>
              {o}
            </button>
          ))}
        </div>
      ) : (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <input className="input flex-1 text-sm" value={answer ?? ''}
            onChange={(e) => setAnswer(e.target.value)} placeholder={t('mistakes.typeAnswer')} />
          <button className="btn-primary px-3" disabled={busy || !answer}><Send size={16} /></button>
        </form>
      )}
      {result && (
        <div className={`mt-3 text-sm rounded-lg p-2 ${result.correct ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30' : 'bg-rose-50 text-rose-700 dark:bg-rose-900/30'}`}>
          {result.correct ? t('mistakes.retryCorrect') : t('mistakes.retryWrong')}
          {result.correctAnswer != null && <> — {String(result.correctAnswer)}</>}
          {result.explanation && <div className="mt-1 text-xs opacity-80">{typeof result.explanation === 'object' ? (result.explanation[lang] ?? result.explanation.en ?? '') : result.explanation}</div>}
        </div>
      )}
    </div>
  );
}

function promptOf(prompt: any, lang: string): string {
  if (typeof prompt === 'string') return prompt;
  if (!prompt || typeof prompt !== 'object') return '';
  const pick = (v: any): string => {
    if (typeof v === 'string') return v;
    if (v && typeof v === 'object') return pick(v[lang] ?? v.en ?? Object.values(v)[0]);
    return '';
  };
  return Object.entries(prompt)
    .map(([k, v]) => (k === 'speak' || k === 'word' ? '' : pick(v)))
    .filter(Boolean)
    .join(' ') || pick(prompt.text ?? prompt.en ?? '');
}

function tryParse(s: string) {
  try { const o = JSON.parse(s); return o.text ?? o.en ?? o.word ?? s; } catch { return s; }
}
