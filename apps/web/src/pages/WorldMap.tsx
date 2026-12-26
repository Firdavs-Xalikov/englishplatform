import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Lock, CheckCircle2, Play, MapPin } from 'lucide-react';

export function WorldMap() {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['world'],
    queryFn: async () => (await api.get('/gamification/world')).data,
  });

  if (isLoading || !data) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-2">{t('world.title')}</h1>
      <p className="text-slate-500 mb-8">{t('landing.slogan')}</p>

      <div className="space-y-10">
        {data.worlds.map((w: any) => (
          <section key={w.id} className={!w.unlocked ? 'opacity-60' : ''}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${w.unlocked ? 'bg-primary-600 text-white' : 'bg-slate-300 dark:bg-slate-600 text-slate-500'}`}>
                {w.order}
              </div>
              <div>
                <h2 className="font-bold text-lg">{w.title}</h2>
                <p className="text-sm text-slate-500">{w.description}</p>
              </div>
              {!w.unlocked && <Lock size={18} className="text-slate-400 ml-auto" />}
              {w.completed && <CheckCircle2 size={20} className="text-emerald-500 ml-auto" />}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {w.lessons.map((l: any) => {
                const done = l.status === 'COMPLETED';
                const locked = l.status === 'LOCKED';
                return (
                  <Link
                    key={l.id}
                    to={locked ? '#' : `/lesson/${l.id}`}
                    onClick={(e) => locked && e.preventDefault()}
                    className={`card p-4 text-center transition hover:scale-[1.03] ${locked ? 'cursor-not-allowed' : ''}`}
                  >
                    <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-2 ${
                      done ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300'
                      : locked ? 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                      : 'bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-300'
                    }`}>
                      {done ? <CheckCircle2 size={20} /> : locked ? <Lock size={18} /> : <Play size={18} />}
                    </div>
                    <div className="text-xs font-semibold line-clamp-2">{l.title}</div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      {l.type === 'CHECKPOINT' ? t('world.checkpoint') : `${l.estimatedMinutes} min`}
                    </div>
                    {l.score > 0 && <div className="text-[10px] text-amber-600 font-bold mt-0.5">{l.score}%</div>}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="card mt-10 p-5 flex items-center gap-3 text-sm text-slate-500">
        <MapPin size={18} className="text-primary-500" />
        {t('world.unlockHint')}
      </div>
    </div>
  );
}
