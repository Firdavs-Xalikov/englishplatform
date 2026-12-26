import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Trophy, Lock } from 'lucide-react';

export function Achievements() {
  const { t, i18n } = useTranslation();
  const { data: achievements, isLoading } = useQuery({
    queryKey: ['achievements', i18n.language],
    queryFn: async () => (await api.get('/gamification/achievements', { params: { lang: i18n.language } })).data,
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  const earned = (achievements ?? []).filter((a: any) => a.earned).length;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-1">{t('achievementsPage.title')}</h1>
      <p className="text-slate-500 mb-6">{earned}/{(achievements ?? []).length} {t('achievementsPage.earned')}</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(achievements ?? []).map((a: any) => (
          <div key={a.id} className={`card p-5 ${a.earned ? '' : 'opacity-50'}`}>
            <div className="flex items-start gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${a.earned ? 'bg-amber-100 dark:bg-amber-900/40' : 'bg-slate-100 dark:bg-slate-700'}`}>
                {a.earned ? (a.icon ?? '🏆') : <Lock size={18} className="text-slate-400" />}
              </div>
              <div>
                <div className="font-bold">{a.title}</div>
                <div className="text-sm text-slate-500">{a.description}</div>
                {(a.xpReward > 0 || a.coinReward > 0) && (
                  <div className="text-xs text-amber-600 font-semibold mt-1 flex gap-2">
                    {a.xpReward > 0 && <span className="flex items-center gap-1"><Trophy size={12} /> +{a.xpReward} XP</span>}
                    {a.coinReward > 0 && <span>+{a.coinReward} {t('common.coins')}</span>}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
