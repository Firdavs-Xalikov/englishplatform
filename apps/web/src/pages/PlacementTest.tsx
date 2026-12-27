import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { useAuth } from '../store/auth';
import { isGuest, saveGuest } from '../lib/guest';
import { GraduationCap, ChevronRight } from 'lucide-react';

export function PlacementTest() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { token } = useAuth();
  const guest = isGuest() && !token;
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);

  const { data: test } = useQuery({
    queryKey: ['placement', i18n.language],
    queryFn: async () => (await api.get('/exams/placement', { params: { lang: i18n.language } })).data,
    retry: false,
  });

  const submitAnswers = (finalAnswers: Record<string, string>) => {
    const payload = {
      answers: Object.entries(finalAnswers).map(([questionId, answer]) => ({ questionId, answer })),
    };
    return api
      .post(guest ? '/exams/placement/guest' : '/exams/placement/submit', payload)
      .then((r) => setResult(r.data));
  };

  const submit = { mutate: () => submitAnswers(answers) };

  const questions = test?.questions ?? [];

  if (result) {
    const recommended = result.recommendedLevel ?? result.level;
    return (
      <div className="max-w-lg mx-auto card p-8 text-center animate-pop">
        <GraduationCap size={48} className="mx-auto text-primary-500 mb-4" />
        <h1 className="text-2xl font-extrabold mb-2">
          {t('placement.result', { level: result.estimatedLevel ?? result.level })}
        </h1>
        <p className="text-slate-500 mb-1">
          {t('placement.score', { score: result.score })} — {result.correct}/{result.total}
        </p>
        <p className="text-sm text-slate-400 mb-1">{t('placement.approximate')}</p>
        {guest && (
          <div className="flex gap-2 justify-center mt-3">
            <button
              className="btn-primary"
              onClick={() => {
                saveGuest({ level: recommended });
                navigate('/lesson-start');
              }}
            >
              {t('placement.startLearning')} <ChevronRight size={16} />
            </button>
            <button className="btn-secondary" onClick={() => navigate('/level-select')}>
              {t('placement.chooseLevel')}
            </button>
          </div>
        )}
        {!guest && (
          <button className="btn-primary mt-4" onClick={() => navigate('/onboarding')}>
            {t('placement.startLearning')} <ChevronRight size={16} />
          </button>
        )}
      </div>
    );
  }

  const q = questions[qi];

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-2">{t('placement.title')}</h1>
      <p className="text-slate-500 mb-8">{t('placement.subtitle')}</p>

      {!test ? (
        <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>
      ) : questions.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-slate-500 mb-4">{t('placement.noQuestions')}</p>
          <button className="btn-primary" onClick={() => navigate(guest ? '/level-select' : '/onboarding')}>{t('common.skip')}</button>
        </div>
      ) : !q ? null : (
        <>
          <div className="flex justify-between text-sm mb-4">
            <span className="font-bold">{t('placement.question')} {qi + 1} {t('placement.of')} {questions.length}</span>
          </div>
          <div className="progress-track mb-6"><div className="progress-fill" style={{ width: `${(qi / questions.length) * 100}%` }} /></div>

          <div className="card p-6">
            <div className="text-lg font-medium mb-4">{typeof q.prompt === 'string' ? q.prompt : q.prompt?.[i18n.language] ?? q.prompt?.en}</div>
            <div className="grid gap-2">
              {(q.answers ?? []).map((a: any) => (
                <button key={a.id}
                  onClick={() => {
                    const next = { ...answers, [q.id]: a.text };
                    setAnswers(next);
                    if (qi < questions.length - 1) setQi(qi + 1);
                    else submitAnswers(next);
                  }}
                  className="text-left rounded-xl border-2 border-slate-200 dark:border-slate-600 px-4 py-3 font-medium hover:border-primary-400 transition">
                  {a.text}
                </button>
              ))}
            </div>
            <button className="btn-ghost mt-4" onClick={() => submit.mutate()}>{t('placement.finishEarly')}</button>
          </div>
        </>
      )}
    </div>
  );
}
