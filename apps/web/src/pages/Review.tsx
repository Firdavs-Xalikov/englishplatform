import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { RotateCcw, Check, Volume2 } from 'lucide-react';

function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export function Review() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [qi, setQi] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);

  const { data: cards, isLoading, refetch } = useQuery({
    queryKey: ['reviews-due'],
    queryFn: async () => (await api.get('/progress/reviews/due')).data,
  });
  const { data: topicCards } = useQuery({
    queryKey: ['topic-reviews-due'],
    queryFn: async () => (await api.get('/adaptive/reviews/due')).data,
  });

  const grade = useMutation({
    mutationFn: async ({ vocabularyId, quality }: any) => api.post('/progress/reviews', { vocabularyId, quality }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reviews-due'] }),
  });
  const gradeTopic = useMutation({
    mutationFn: async ({ topicKey, quality }: any) => api.post('/adaptive/reviews', { topicKey, quality }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['topic-reviews-due'] }),
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  const list = cards ?? [];
  const topics = topicCards ?? [];
  if ((list.length === 0 && topics.length === 0) || done) {
    return (
      <div className="max-w-lg mx-auto card p-8 text-center animate-pop">
        <Check size={48} className="mx-auto text-emerald-500 mb-4" />
        <h1 className="text-2xl font-extrabold mb-2">{t('review.title')}</h1>
        <p className="text-slate-500 mb-4">{done ? t('review.sessionDone', { score: correct }) : t('review.allCaughtUp')}</p>
        {done && topics.length > 0 && (
          <p className="text-sm text-amber-600 mb-3">{t('review.topicsRemaining', { count: topics.length })}</p>
        )}
        <button className="btn-primary" onClick={() => { setQi(0); setCorrect(0); setDone(false); refetch(); }}>
          <RotateCcw size={16} /> {t('review.restart')}
        </button>
      </div>
    );
  }

  const card = list[Math.min(qi, list.length - 1)];
  const next = (ok: boolean) => {
    if (ok) setCorrect((c) => c + 1);
    grade.mutate({ vocabularyId: card.vocabularyId, quality: ok ? 'GOOD' : 'AGAIN' });
    if (qi >= list.length - 1) setDone(true);
    else setQi(qi + 1);
  };

  return (
    <div className="max-w-xl mx-auto">
      {topics.length > 0 && (
        <div className="card p-4 mb-4">
          <h2 className="font-bold text-sm mb-2">{t('review.topicsDue', { count: topics.length })}</h2>
          <div className="space-y-2">
            {topics.slice(0, 5).map((tp: any) => (
              <div key={tp.topicKey} className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800 px-3 py-2">
                <div>
                  <span className="font-medium text-sm">{tp.topicKey.replace(/^(grammar|vocab|skill):/, '')}</span>
                  <span className="text-xs text-slate-400 ml-2">{tp.mastery}%</span>
                </div>
                <div className="flex gap-2">
                  <button className="text-xs btn-secondary !py-1 !px-2" onClick={() => gradeTopic.mutate({ topicKey: tp.topicKey, quality: 'AGAIN' })}>
                    {t('review.forgot')}
                  </button>
                  <button className="text-xs btn-primary !py-1 !px-2" onClick={() => gradeTopic.mutate({ topicKey: tp.topicKey, quality: 'GOOD' })}>
                    {t('review.knew')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-extrabold">{t('review.title')}</h1>
        <span className="text-sm text-slate-500">{qi + 1}/{list.length} • ✓ {correct}</span>
      </div>
      <div className="progress-track mb-6"><div className="progress-fill" style={{ width: `${(qi / list.length) * 100}%` }} /></div>

      <div className="card p-8 text-center">
        <button onClick={() => speak(card.word)} className="w-14 h-14 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 flex items-center justify-center mx-auto mb-4" aria-label={t('vocabPage.listen')}>
          <Volume2 size={24} />
        </button>
        <div className="text-3xl font-black mb-1">{card.word}</div>
        <div className="text-slate-500 mb-6">{card.ipa}</div>

        <div className="grid sm:grid-cols-2 gap-3 mb-6">
          <div className="rounded-xl bg-primary-50 dark:bg-primary-900/30 p-3">
            <div className="text-xs font-bold uppercase text-slate-400 mb-1">{t('review.meaning')}</div>
            <div className="font-semibold">{card.translation}</div>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-700/50 p-3">
            <div className="text-xs font-bold uppercase text-slate-400 mb-1">{t('review.example')}</div>
            <div className="font-medium text-sm">{card.example ?? '—'}</div>
          </div>
        </div>

        <p className="text-sm text-slate-500 mb-4">{t('review.didYouKnow')}</p>
        <div className="flex gap-3 justify-center">
          <button className="btn-secondary !bg-rose-50 !text-rose-600 dark:!bg-rose-900/30 dark:!text-rose-300" onClick={() => next(false)}>
            {t('review.forgot')}
          </button>
          <button className="btn-primary" onClick={() => next(true)}>
            <Check size={16} /> {t('review.knew')}
          </button>
        </div>
      </div>
    </div>
  );
}
