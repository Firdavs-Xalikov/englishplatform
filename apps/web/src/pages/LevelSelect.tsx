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

export function LevelSelect() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { token } = useAuth();

  const { data: levels } = useQuery({
    queryKey: ['levels'],
    queryFn: async () => (await api.get('/content/levels')).data,
  });
  const [busy, setBusy] = useState(false);

  const statusOf = (lv: string) =>
    levels?.find((l: any) => l.level === lv)?.status ?? 'IN_DEVELOPMENT';

  /** First published lesson the guest hasn't completed, within the level's worlds. */
  const firstLessonFor = async (level: string): Promise<string | null> => {
    const { data: courses } = await api.get('/content/courses');
    const done = new Set(getGuest().lessons.map((l) => l.lessonId));
    const worldOrders = level === 'A0' ? [1] : [2, 3, 4, 5, 6];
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

  const pick = async (level: string) => {
    setBusy(true);
    try {
      if (isGuest() && !token) {
        saveGuest({ level });
        const lessonId = await firstLessonFor(level);
        navigate(lessonId ? `/lesson/${lessonId}` : '/lesson-start');
        return;
      }
      try {
        await api.patch('/users/me/level', { level });
      } catch { /* level may already be set via onboarding */ }
      navigate('/roadmap');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <Compass className="mx-auto text-primary-500 mb-3" size={40} />
        <h1 className="text-3xl font-extrabold">{t('levels.title')}</h1>
        <p className="text-slate-500 mt-2 max-w-xl mx-auto">{t('levels.subtitle')}</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lv) => {
          const Icon = LEVEL_ICONS[lv];
          const available = statusOf(lv) === 'AVAILABLE';
          const dots = { A0: 1, A1: 2, A2: 3, B1: 4, B2: 5, C1: 6, C2: 7 }[lv]!;
          return (
            <div
              key={lv}
              className={`card p-5 flex flex-col ${available ? 'hover:shadow-lg hover:-translate-y-0.5 transition' : 'opacity-70'}`}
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
              {available ? (
                <button onClick={() => pick(lv)} disabled={busy} className="btn-primary w-full">
                  {t('levels.select')} <ArrowRight size={16} />
                </button>
              ) : (
                <div className="text-center text-xs font-semibold text-amber-600 bg-amber-50 dark:bg-amber-900/20 rounded-lg py-2">
                  {t('levels.inDevelopment')}
                </div>
              )}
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
