import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';

const STEPS = ['ageGroup', 'nativeLang', 'goal', 'level', 'dailyTime', 'activities'] as const;

export function Onboarding() {
  const { t, i18n } = useTranslation();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    ageGroup: 'ADULT',
    nativeLanguage: i18n.language,
    goal: 'fun',
    level: 'unknown',
    dailyGoalMinutes: 10,
    activities: [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const set = (k: string, v: any) => setData((d) => ({ ...d, [k]: v }));
  const toggle = (act: string) =>
    setData((d) => ({
      ...d,
      activities: d.activities.includes(act)
        ? d.activities.filter((a) => a !== act)
        : [...d.activities, act],
    }));

  const finish = async () => {
    setLoading(true);
    setError('');
    try {
      // onboarding answers are coarse — map them onto CEFR levels
      const levelMap: Record<string, string> = { zero: 'A0', some: 'A1', test: 'unknown' };
      await api.patch('/users/me/onboarding', {
        ...data,
        level: levelMap[data.level] ?? 'unknown',
        activities: data.activities.join(','),
      });
      navigate(data.level === 'test' ? '/placement' : '/roadmap');
    } catch (err: any) {
      setError(err.response?.data?.message ?? t('errors.generic'));
    } finally {
      setLoading(false);
    }
  };

  const current = STEPS[step];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-emerald-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="card w-full max-w-lg p-8">
        <div className="flex gap-1.5 mb-6">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-primary-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
          ))}
        </div>
        <h1 className="text-2xl font-bold mb-6">{t('onboarding.title')}</h1>

        {current === 'ageGroup' && (
          <div className="space-y-2">
            <h2 className="font-semibold">{t('onboarding.ageGroup')}</h2>
            {(['CHILD', 'TEEN', 'ADULT'] as const).map((g) => (
              <button key={g} onClick={() => set('ageGroup', g)}
                className={`w-full text-left rounded-xl border p-4 transition ${data.ageGroup === g ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30' : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'}`}>
                {t(`onboarding.${g.toLowerCase()}`)}
              </button>
            ))}
          </div>
        )}

        {current === 'nativeLang' && (
          <div className="space-y-2">
            <h2 className="font-semibold">{t('onboarding.nativeLang')}</h2>
            {[['en', 'English'], ['ru', 'Русский'], ['uz', 'O‘zbek']].map(([c, label]) => (
              <button key={c} onClick={() => set('nativeLanguage', c)}
                className={`w-full text-left rounded-xl border p-4 transition ${data.nativeLanguage === c ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30' : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'}`}>
                {label}
              </button>
            ))}
          </div>
        )}

        {current === 'goal' && (
          <div className="space-y-2">
            <h2 className="font-semibold">{t('onboarding.goal')}</h2>
            {['work', 'study', 'travel', 'fun', 'other'].map((g) => (
              <button key={g} onClick={() => set('goal', g)}
                className={`w-full text-left rounded-xl border p-4 transition ${data.goal === g ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30' : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'}`}>
                {t(`onboarding.goal${g.charAt(0).toUpperCase() + g.slice(1)}`)}
              </button>
            ))}
          </div>
        )}

        {current === 'level' && (
          <div className="space-y-2">
            <h2 className="font-semibold">{t('onboarding.level')}</h2>
            {[
              ['zero', 'levelZero'],
              ['some', 'levelSome'],
              ['test', 'levelTest'],
            ].map(([v, k]) => (
              <button key={v} onClick={() => set('level', v)}
                className={`w-full text-left rounded-xl border p-4 transition ${data.level === v ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30' : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'}`}>
                {t(`onboarding.${k}`)}
              </button>
            ))}
          </div>
        )}

        {current === 'dailyTime' && (
          <div className="space-y-2">
            <h2 className="font-semibold">{t('onboarding.dailyTime')}</h2>
            <div className="grid grid-cols-3 gap-2">
              {[5, 10, 15, 20, 30, 45, 60, 90, 120].map((m) => (
                <button key={m} onClick={() => set('dailyGoalMinutes', m)}
                  className={`rounded-xl border p-4 font-bold transition ${data.dailyGoalMinutes === m ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700' : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'}`}>
                  {m} min
                </button>
              ))}
            </div>
          </div>
        )}

        {current === 'activities' && (
          <div className="space-y-2">
            <h2 className="font-semibold">{t('onboarding.activities')}</h2>
            <div className="grid grid-cols-2 gap-2">
              {['lessons', 'listening', 'speaking', 'reading'].map((a) => (
                <button key={a} onClick={() => toggle(a.toUpperCase())}
                  className={`rounded-xl border p-4 font-medium transition ${data.activities.includes(a.toUpperCase()) ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700' : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'}`}>
                  {t(`onboarding.act${a.charAt(0).toUpperCase() + a.slice(1)}`)}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && <div className="text-red-500 text-sm mt-4">{error}</div>}
        <div className="flex justify-between mt-8">
          <button className="btn-ghost" onClick={() => step > 0 ? setStep(step - 1) : navigate('/dashboard')} disabled={step === 0 && loading}>
            {t('common.back')}
          </button>
          {step < STEPS.length - 1 ? (
            <button className="btn-primary" onClick={() => setStep(step + 1)}>{t('common.next')}</button>
          ) : (
            <button className="btn-primary" onClick={finish} disabled={loading}>
              {loading ? t('common.loading') : t('onboarding.startPath')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
