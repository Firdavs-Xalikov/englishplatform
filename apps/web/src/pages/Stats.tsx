import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { BookOpen, Target, Flame, Zap, Trophy } from 'lucide-react';

const DAY_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Stats() {
  const { t } = useTranslation();
  const { data } = useQuery({
    queryKey: ['gamification-stats'],
    queryFn: async () => (await api.get('/gamification/stats')).data,
  });
  const { data: mastery } = useQuery({
    queryKey: ['topic-mastery'],
    queryFn: async () => (await api.get('/adaptive/mastery')).data,
  });
  const { data: gaps } = useQuery({
    queryKey: ['adaptive-gaps'],
    queryFn: async () => (await api.get('/adaptive/gaps')).data,
  });
  const { data: leaderboard } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => (await api.get('/social/leaderboard')).data,
  });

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
    { icon: Trophy, label: t('stats.achievementsEarned'), value: data.achievementsEarned ?? 0, color: 'text-violet-500 bg-violet-100 dark:bg-violet-900/40' },
  ];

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

      {/* Mastery by topic */}
      <div className="card p-5 mb-6">
        <h2 className="font-bold mb-4">{t('stats.masteryTitle')}</h2>
        {!mastery?.length ? (
          <p className="text-sm text-slate-500">{t('stats.masteryEmpty')}</p>
        ) : (
          <div className="space-y-2">
            {mastery
              .filter((m: any) => m.attempts > 0)
              .sort((a: any, b: any) => a.score - b.score)
              .map((m: any) => (
                <div key={m.topicKey} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-40 truncate">{m.topicKey.replace(/^(grammar|vocab|skill):/, '')}</span>
                  <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        m.score >= 80 ? 'bg-emerald-500' : m.score >= 60 ? 'bg-sky-500' : m.score >= 40 ? 'bg-orange-400' : 'bg-rose-400'
                      }`}
                      style={{ width: `${m.score}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold w-10 text-right">{m.score}%</span>
                  <span className="text-[10px] text-slate-400 w-24">{t(`mastery.${m.category}`)}</span>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Knowledge gaps */}
      {gaps?.weakTopics?.length > 0 && (
        <div className="card p-5 mb-6">
          <h2 className="font-bold mb-3">{t('stats.weakTopics')}</h2>
          <div className="flex flex-wrap gap-2">
            {gaps.weakTopics.slice(0, 8).map((w: any) => (
              <span key={w.topicKey} className="badge bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300">
                {w.slug ?? w.topicKey} · {w.mastery}%
              </span>
            ))}
          </div>
        </div>
      )}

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

