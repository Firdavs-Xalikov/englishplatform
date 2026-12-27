import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import { useAuth } from '../store/auth';
import { saveGuest, isGuest, getGuest } from '../lib/guest';
import {
  Sprout, Footprints, Map, MessagesSquare, Briefcase,
  GraduationCap, Crown, Compass, ArrowRight, Clock,
} from 'lucide-react';

const LEVEL_ICONS: Record<string, any> = {
  A0: Sprout, A1: Footprints, A2: Map, B1: MessagesSquare,
  B2: Briefcase, C1: GraduationCap, C2: Crown,
};
const LEVEL_COLORS: Record<string, string> = {
  A0: 'from-emerald-400 to-teal-500', A1: 'from-sky-400 to-blue-500',
  A2: 'from-indigo-400 to-violet-500', B1: 'from-violet-400 to-purple-500',
  B2: 'from-amber-400 to-orange-500', C1: 'from-rose-400 to-pink-500',
  C2: 'from-slate-500 to-slate-700',
};

const DURATIONS = [5, 10, 15, 20, 30, 45, 60, 90, 120];

export function LevelSelect() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { token } = useAuth();

  const { data: levels } = useQuery({
    queryKey: ['levels'],
    queryFn: async () => (await api.get('/content/levels')).data,
  });
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [minutes, setMinutes] = useState(20);

  const hasContent = (lv: string) =>
    levels?.find((l: any) => l.level === lv)?.hasContent !== false;

  /** First published lesson the guest hasn't completed, within the level's worlds. */
  const firstLessonFor = async (level: string): Promise<string | null> => {
    const { data: courses } = await api.get('/content/courses');
    const done = new Set(getGuest().lessons.map((l) => l.lessonId));
    const worldOrders = level === 'A0' ? [1] : [2, 3, 4, 5, 6]; // higher levels start on the full A1 course until their curriculum ships
    for (const c of courses) {
      for (const w of c.worlds ?? []) {
        if (!worldOrders.includes(w.order)) continue;
        for (const l of w.lessons ?? []) {
          if (!done.has(l.id)) return l.id;
        }
      }
    }
    return null;
  };

  const confirm = async () => {
    const level = picked;
    if (!level) return;
    setBusy(true);
    try {
      if (isGuest() && !token) {
        saveGuest({ level, durationMinutes: minutes });
        const lessonId = await firstLessonFor(level);
        navigate(lessonId ? `/lesson/${lessonId}` : '/lesson-start');
        return;
      }
      try {
        await api.patch('/users/me/level', { level });
        await api.patch('/users/me/learning-prefs', {
          lessonDurationMinutes: minutes,
          dailyGoalMinutes: minutes,
        });
      } catch { /* level may already be set via onboarding */ }
      navigate('/roadmap');
    } finally {
      setBusy(false);
    }
  };

  if (picked) {
    return (
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <Clock className="mx-auto text-primary-500 mb-3" size={40} />
          <h1 className="text-2xl font-extrabold">{t('levels.durationTitle', { level: picked })}</h1>
          <p className="text-slate-500 mt-2">{t('levels.durationSubtitle')}</p>
        </div>
        <div className="grid grid-cols-3 gap-2 mb-6">
          {DURATIONS.map((m) => (
            <button
              key={m}
              onClick={() => setMinutes(m)}
              className={`rounded-xl border p-4 font-bold transition ${minutes === m ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700' : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'}`}
            >
              {m}<span className="block text-xs font-normal text-slate-400">{t('common.minutes')}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <button className="btn-ghost flex-1" onClick={() => setPicked(null)}>{t('common.back')}</button>
          <button className="btn-primary flex-1" disabled={busy} onClick={confirm}>
            {t('levels.startLearning')} <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <Compass className="mx-auto text-primary-500 mb-3" size={40} />
        <h1 className="text-3xl font-extrabold">{t('levels.title')}</h1>
        <p className="text-slate-500 mt-2 max-w-xl mx-auto">{t('levels.subtitle')}</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {['A0', 'A1'].map((lv) => {
          const Icon = LEVEL_ICONS[lv];
          const content = hasContent(lv);
          const dots = { A0: 1, A1: 2, A2: 3, B1: 4, B2: 5, C1: 6, C2: 7 }[lv]!;
          return (
            <div
              key={lv}
              className="card p-5 flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${LEVEL_COLORS[lv]} text-white flex items-center justify-center`}>
                  <Icon size={22} />
                </div>
                <div>
                  <div className="font-extrabold text-lg">{lv}</div>
                  <div className="text-xs text-slate-500">{t(`levels.names.${lv}`)}</div>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">{t(`levels.desc.${lv}`)}</p>
              <p className="text-xs italic text-slate-400 mb-3">“{t(`levels.example.${lv}`)}”</p>
              <div className="flex gap-1 mb-3" aria-label={t('levels.difficulty')}>
                {Array.from({ length: 7 }, (_, i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded-full ${i < dots ? 'bg-primary-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                ))}
              </div>
              <p className="text-xs text-slate-500 mb-4 flex-1">{t(`levels.goals.${lv}`)}</p>
              {!content && (
                <p className="text-[10px] text-amber-600 bg-amber-50 dark:bg-amber-900/20 rounded-lg py-1 px-2 mb-2 text-center">
                  {t('levels.curriculumWip')}
                </p>
              )}
              <button onClick={() => setPicked(lv)} disabled={busy || !content} className="btn-primary w-full">
                {t('levels.select')} <ArrowRight size={16} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="card p-5 mt-8 flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="flex items-center gap-3">
          <Clock size={22} className="text-primary-500 shrink-0" />
          <div>
            <div className="font-bold">{t('levels.notSure')}</div>
            <div className="text-sm text-slate-500">{t('levels.notSureDesc')}</div>
          </div>
        </div>
        <button
          className="btn-secondary shrink-0"
          onClick={() => navigate(isGuest() && !token ? '/placement-guest' : '/placement')}
        >
          {t('levels.takeTest')}
        </button>
      </div>

      <p className="text-center text-xs text-slate-400 mt-6">{t('levels.disclaimer')}</p>
    </div>
  );
}
