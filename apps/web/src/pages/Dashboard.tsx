import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Play, Flame, Star, Coins, BookOpen, RotateCcw, Lightbulb, Target } from 'lucide-react';

export function Dashboard() {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await api.get('/users/me/dashboard')).data,
  });
  const { data: next } = useQuery({
    queryKey: ['adaptive-next'],
    queryFn: async () => (await api.get('/adaptive/next')).data,
  });

  if (isLoading || !data) {
    return <div className="flex justify-center py-20 text-slate-400">{t('common.loading')}</div>;
  }

  const { user, stats, nextLesson, dailyChallenges, dailyFact } = data;
  const name = user?.name?.split(' ')[0] ?? '';
  const goal = user?.profile?.dailyGoalMinutes ?? 10;
  const continueHref =
    next?.kind === 'LESSON' || next?.kind === 'PRACTICE' || next?.kind === 'REVISION'
      ? `/lesson/${next.lessonId}`
      : next?.kind === 'REVIEW'
        ? '/review'
        : next?.kind === 'EXAM'
          ? '/exams'
          : nextLesson
            ? `/lesson/${nextLesson.id}`
            : '/roadmap';

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Hero / continue */}
      <div className="card p-6 bg-gradient-to-r from-primary-600 to-indigo-700 !border-0 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold">{t('dashboard.welcome')}, {name}!</h1>
            <p className="opacity-90 mt-1">
              {user?.level} • {stats?.lessonsCompleted ?? 0} {t('dashboard.nextLesson').toLowerCase()}
            </p>
          </div>
          <Link to={continueHref} className="inline-flex items-center gap-2 rounded-xl bg-white text-primary-700 font-bold px-6 py-3 hover:bg-primary-50 transition shadow-lg">
            <Play size={20} /> {t('dashboard.continueJourney')}
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={<Target className="text-primary-500" />} label={t('dashboard.dailyGoal')} value={`${goal} min`} />
        <StatCard icon={<Star className="text-amber-500" />} label={t('dashboard.xpToday')} value={stats?.xpToday ?? 0} />
        <StatCard icon={<BookOpen className="text-emerald-500" />} label={t('dashboard.wordsLearned')} value={stats?.wordsLearned ?? 0} />
        <StatCard icon={<RotateCcw className="text-rose-500" />} label={t('dashboard.reviewsDue')} value={stats?.reviewsDue ?? 0} />
      </div>

      {/* Quick practice */}
      <div className="flex flex-wrap gap-2">
        <Link to="/roadmap" className="badge bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 px-4 py-2 font-semibold hover:bg-indigo-100 transition">
          {t('nav.roadmap')}
        </Link>
        <Link to="/knowledge-map" className="badge bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-300 px-4 py-2 font-semibold hover:bg-teal-100 transition">
          {t('nav.knowledgeMap')}
        </Link>
        <Link to="/review" className="badge bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 px-4 py-2 font-semibold hover:bg-rose-100 transition">
          <RotateCcw size={14} className="inline mr-1" /> {t('review.title')}
        </Link>
        <Link to="/practice/listening" className="badge bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-300 px-4 py-2 font-semibold hover:bg-sky-100 transition">
          {t('practice.listening')}
        </Link>
        <Link to="/practice/speaking" className="badge bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300 px-4 py-2 font-semibold hover:bg-emerald-100 transition">
          {t('practice.speaking')}
        </Link>
        <Link to="/practice/reading" className="badge bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-300 px-4 py-2 font-semibold hover:bg-violet-100 transition">
          {t('practice.reading')}
        </Link>
        <Link to="/practice/writing" className="badge bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300 px-4 py-2 font-semibold hover:bg-amber-100 transition">
          {t('practice.writing')}
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Next lesson */}
        <div className="card p-5 md:col-span-2">
          <h2 className="font-bold text-lg mb-3 flex items-center gap-2"><Play size={18} className="text-primary-500" /> {t('dashboard.nextLesson')}</h2>
          {nextLesson ? (
            <Link to={`/lesson/${nextLesson.id}`} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-4 hover:border-primary-400 transition">
              <div>
                <div className="font-semibold">{nextLesson.title}</div>
                <div className="text-sm text-slate-500">{nextLesson.estimatedMinutes} min • +{nextLesson.xpReward} XP</div>
              </div>
              <span className="btn-primary !py-2 !px-4 text-sm">{t('common.start')}</span>
            </Link>
          ) : (
            <p className="text-slate-500">{t('dashboard.noLessons')}</p>
          )}
          {stats?.openMistakes > 0 && (
            <Link to="/mistakes" className="mt-3 flex items-center gap-2 text-sm text-rose-600 font-medium">
              <RotateCcw size={16} /> {stats.openMistakes} {t('dashboard.mistakesToReview').toLowerCase()}
            </Link>
          )}
        </div>

        {/* Daily fact */}
        <div className="card p-5">
          <h2 className="font-bold text-lg mb-2 flex items-center gap-2"><Lightbulb className="text-amber-500" /> {t('dashboard.dailyFact')}</h2>
          {dailyFact ? (
            <div>
              <div className="font-semibold text-sm">{dailyFact.translations?.[0]?.title ?? dailyFact.slug}</div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-4">{dailyFact.translations?.[0]?.text}</p>
              <Link to="/discover" className="text-sm text-primary-600 font-medium mt-2 inline-block">{t('discover.title')} →</Link>
            </div>
          ) : <p className="text-sm text-slate-500">—</p>}
        </div>
      </div>

      {/* Challenges */}
      <div className="card p-5">
        <h2 className="font-bold text-lg mb-3">{t('dashboard.challenges')}</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {dailyChallenges?.map((c: any) => {
            const tr = c.translations?.find((x: any) => x.lang === 'en') ?? c.translations?.[0];
            const prog = c.completions?.[0];
            const pct = prog ? Math.min(100, Math.round((prog.progress / c.target) * 100)) : 0;
            return (
              <div key={c.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                <div className="font-semibold text-sm mb-2">{tr?.title ?? c.key}</div>
                <div className="progress-track mb-1"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
                <div className="text-xs text-slate-500">{prog?.progress ?? 0}/{c.target} • +{c.xpReward} XP</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Streak & level strip */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="card p-4">
          <Flame className="mx-auto text-orange-500 mb-1" size={22} />
          <div className="font-bold text-xl">{user?.streak?.current ?? 0}</div>
          <div className="text-xs text-slate-500">{t('common.streak')}</div>
        </div>
        <div className="card p-4">
          <Star className="mx-auto text-amber-500 mb-1" size={22} />
          <div className="font-bold text-xl">{user?.xp ?? 0}</div>
          <div className="text-xs text-slate-500">{t('common.xp')}</div>
        </div>
        <div className="card p-4">
          <Coins className="mx-auto text-yellow-600 mb-1" size={22} />
          <div className="font-bold text-xl">{user?.coins ?? 0}</div>
          <div className="text-xs text-slate-500">{t('common.coins')}</div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center shrink-0">{icon}</div>
      <div className="min-w-0">
        <div className="text-xs text-slate-500 truncate">{label}</div>
        <div className="font-bold text-lg">{value}</div>
      </div>
    </div>
  );
}
