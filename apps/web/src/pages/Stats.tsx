import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import {
  BookOpen,
  Target,
  Flame,
  Zap,
  Trophy,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
  GraduationCap,
} from 'lucide-react';

const DAY_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function monthParam(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function Stats() {
  const { t, i18n } = useTranslation();
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState<string | null>(null);
  const tzOffset = new Date().getTimezoneOffset();

  const { data } = useQuery({
    queryKey: ['gamification-stats'],
    queryFn: async () => (await api.get('/gamification/stats')).data,
  });
  const { data: analytics } = useQuery({
    queryKey: ['progress-analytics', monthParam(cursor), i18n.language],
    queryFn: async () =>
      (
        await api.get('/progress/analytics', {
          params: { month: monthParam(cursor), tzOffset },
        })
      ).data,
  });
  const { data: leaderboard } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => (await api.get('/social/leaderboard')).data,
  });

  const calendar = useMemo(() => {
    if (!analytics?.days) return null;
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = first.getDay();
    const cells: ({ date: string } & any)[] = [];
    for (let i = 0; i < offset; i++) cells.push({ empty: true });
    for (const d of analytics.days) {
      cells.push({ ...d, dayNum: Number(d.date.slice(8, 10)) });
    }
    return { cells, daysInMonth };
  }, [analytics, cursor]);

  const selectedDay = analytics?.days?.find((d: any) => d.date === selected);

  if (!data) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  // aggregate XP per weekday for the last 7 days
  const byDay: Record<string, number> = {};
  for (const w of data.weeklyXp ?? []) {
    const d = new Date(w.date);
    const key = DAY_KEYS[d.getDay()];
    byDay[key] = (byDay[key] ?? 0) + (w.xp ?? 0);
  }
  const weeklyData = DAY_KEYS.slice(1).concat(DAY_KEYS[0]).map((d) => ({ day: d, xp: byDay[d] ?? 0 }));

  const cards = [
    { icon: Zap, label: t('stats.totalXp'), value: data.xp ?? 0, color: 'text-amber-500 bg-amber-100 dark:bg-amber-900/40' },
    { icon: Flame, label: t('stats.streak'), value: data.streak?.current ?? 0, color: 'text-orange-500 bg-orange-100 dark:bg-orange-900/40' },
    { icon: BookOpen, label: t('stats.lessonsCompleted'), value: data.lessonsCompleted ?? 0, color: 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/40' },
    { icon: Target, label: t('stats.wordsLearned'), value: data.wordsLearned ?? 0, color: 'text-primary-500 bg-primary-100 dark:bg-primary-900/40' },
  ];

  const skills: any[] = analytics?.skills ?? [];
  const goalPct =
    analytics?.totals?.studiedDays > 0
      ? Math.round((analytics.totals.goalDays / analytics.totals.studiedDays) * 100)
      : null;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-8">{t('stats.title')}</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((c, i) => (
          <div key={i} className="card p-4 flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.color}`}>
              <c.icon size={22} />
            </div>
            <div>
              <div className="text-2xl font-black">{c.value}</div>
              <div className="text-xs text-slate-500">{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Learning calendar */}
      <div className="card p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold flex items-center gap-2">
            <CalendarDays size={18} className="text-primary-500" /> {t('stats.calendar')}
          </h2>
          <div className="flex items-center gap-2">
            <button
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
              aria-label={t('stats.prevMonth')}
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm font-semibold w-36 text-center">
              {cursor.toLocaleDateString(i18n.language, { month: 'long', year: 'numeric' })}
            </span>
            <button
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
              aria-label={t('stats.nextMonth')}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1">
          {DAY_KEYS.map((d) => (
            <div key={d} className="text-center text-[10px] font-semibold text-slate-400 uppercase py-1">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {(calendar?.cells ?? []).map((c: any, i: number) => {
            if (c.empty) return <div key={i} />;
            const isToday = c.date === new Date().toISOString().slice(0, 10);
            const isSelected = c.date === selected;
            return (
              <button
                key={c.date}
                onClick={() => setSelected(isSelected ? null : c.date)}
                className={`aspect-square rounded-lg text-xs font-medium flex flex-col items-center justify-center transition-colors ${
                  isSelected
                    ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/30'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                } ${
                  c.goalMet
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                    : c.studied
                      ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200'
                      : 'text-slate-400'
                }`}
              >
                <span className={isToday ? 'font-black underline' : ''}>{c.dayNum}</span>
                {c.goalMet && <span className="w-1 h-1 rounded-full bg-emerald-500 mt-0.5" />}
              </button>
            );
          })}
        </div>
        <div className="flex gap-4 mt-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-emerald-200 dark:bg-emerald-800" /> {t('stats.goalMet')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-sky-200 dark:bg-sky-800" /> {t('stats.studied')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-slate-200 dark:bg-slate-700" /> {t('stats.noActivity')}
          </span>
        </div>

        {selectedDay && (
          <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-sm">
            <div className="font-semibold mb-2">{selectedDay.date}</div>
            {!selectedDay.studied ? (
              <p className="text-slate-500">{t('stats.noActivity')}</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-1.5">
                <span>{t('stats.studyTime')}: <b>{selectedDay.minutes}m</b></span>
                <span>XP: <b>{selectedDay.xp}</b></span>
                <span>{t('stats.lessonsCompleted')}: <b>{selectedDay.lessons}</b></span>
                <span>{t('stats.attempts')}: <b>{selectedDay.attempts}</b></span>
                <span>
                  {t('stats.accuracy')}:{' '}
                  <b>{selectedDay.accuracy != null ? `${selectedDay.accuracy}%` : '—'}</b>
                </span>
                <span>{t('stats.wordsLearned')}: <b>{selectedDay.wordsLearned}</b></span>
                <span>{t('stats.wordsReviewed')}: <b>{selectedDay.wordsReviewed}</b></span>
                <span>{t('stats.mistakesMade')}: <b>{selectedDay.mistakes}</b></span>
              </div>
            )}
          </div>
        )}

        {analytics?.totals && (
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Clock size={12} /> {t('stats.monthMinutes')}: <b className="text-slate-700 dark:text-slate-200">{analytics.totals.totalMinutes}m</b></span>
            <span>{t('stats.activeDays')}: <b className="text-slate-700 dark:text-slate-200">{analytics.totals.studiedDays}</b></span>
            <span>{t('stats.goalCompletion')}: <b className="text-slate-700 dark:text-slate-200">{goalPct != null ? `${goalPct}%` : '—'}</b></span>
          </div>
        )}
      </div>

      {/* Skill mastery */}
      <div className="card p-5 mb-6">
        <h2 className="font-bold mb-4">{t('stats.skillsTitle')}</h2>
        {skills.length === 0 ? (
          <p className="text-sm text-slate-500">{t('stats.skillsEmpty')}</p>
        ) : (
          <div className="space-y-2">
            {[...skills]
              .sort((a, b) => b.score - a.score)
              .slice(0, 12)
              .map((m) => (
                <div key={m.topicKey} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-40 truncate">
                    {m.topicKey.replace(/^(grammar|vocab|skill):/, '')}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        m.score >= 80 ? 'bg-emerald-500' : m.score >= 60 ? 'bg-sky-500' : m.score >= 40 ? 'bg-orange-400' : 'bg-rose-400'
                      }`}
                      style={{ width: `${m.score}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold w-10 text-right">{m.score}%</span>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Assessments */}
      <div className="card p-5 mb-6">
        <h2 className="font-bold mb-4 flex items-center gap-2">
          <GraduationCap size={18} className="text-primary-500" /> {t('stats.assessmentsTitle')}
        </h2>
        {!analytics?.recentAssessments?.length ? (
          <p className="text-sm text-slate-500">{t('stats.assessmentsEmpty')}</p>
        ) : (
          <div className="space-y-1.5">
            {analytics.recentAssessments.map((a: any) => (
              <div key={a.id} className="flex items-center gap-3 text-sm">
                <span className="flex-1 font-medium truncate">{a.title}</span>
                <span className="text-xs text-slate-400">{a.level}</span>
                <span className="font-bold">{a.percent}%</span>
                <span
                  className={`text-xs font-semibold ${
                    a.passed ? 'text-emerald-600' : 'text-rose-500'
                  }`}
                >
                  {a.passed ? t('stats.passed') : t('stats.failed')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Leaderboard */}
      <div className="card p-5 mb-6">
        <h2 className="font-bold mb-4 flex items-center gap-2"><Trophy size={18} className="text-amber-500" /> {t('social.leaderboard')}</h2>
        {(!leaderboard || leaderboard.length === 0) ? (
          <p className="text-sm text-slate-500">{t('social.emptyLeaderboard')}</p>
        ) : (
          <div className="space-y-1">
            {leaderboard.slice(0, 10).map((u: any, i: number) => (
              <div key={u.id} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm">
                <span className="w-6 font-bold text-slate-400">{i + 1}</span>
                <span className="flex-1 font-medium truncate">{u.name}</span>
                <span className="text-xs text-slate-500">{u.streak ?? 0}d</span>
                <span className="font-bold text-amber-600 w-16 text-right">{u.xp ?? 0} XP</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-5">
        <h2 className="font-bold mb-4">{t('stats.weeklyXp')}</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={weeklyData}>
            <XAxis dataKey="day" fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip />
            <Bar dataKey="xp" fill="#6366f1" radius={[6, 6, 0, 0]} name={t('common.xp')} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
