import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { CheckCircle2, Play, MapPin, Compass, Sparkles } from 'lucide-react';

export function WorldMap() {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['world'],
    queryFn: async () => (await api.get('/gamification/world')).data,
  });
  const { data: next } = useQuery({
    queryKey: ['adaptive-next'],
    queryFn: async () => (await api.get('/adaptive/next')).data,
    retry: false,
  });

  if (isLoading || !data) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  const userLevel = data.level ?? 'A0';
  const hasDedicatedContent = ['A0', 'A1'].includes(userLevel);
  const nextLessonId =
    next && ['LESSON', 'PRACTICE', 'REVISION'].includes(next.kind) ? next.lessonId : null;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-2">{t('world.title')}</h1>
      <p className="text-slate-500 mb-8">{t('landing.slogan')}</p>

      {!hasDedicatedContent && (
        <div className="card p-4 mb-8 flex flex-wrap items-center gap-3 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
          <Compass size={20} className="text-amber-600 shrink-0" />
          <p className="text-sm flex-1">
            <b>{userLevel}</b> — {t('levels.curriculumWip')}
          </p>
          <Link to="/roadmap" className="btn-secondary text-sm !py-1.5">{t('nav.roadmap')}</Link>
          <Link to="/knowledge-map" className="btn-secondary text-sm !py-1.5">{t('nav.knowledgeMap')}</Link>
        </div>
      )}

      <div className="space-y-10">
        {(() => {
          let lastLevel = '';
          return data.worlds.map((w: any, wi: number) => {
          const worldLevel = w.courseLevel ?? 'A1';
          const isUserLevelWorld = worldLevel.includes(userLevel) || userLevel.includes(worldLevel);
          const showLevelHeader = worldLevel !== lastLevel;
          lastLevel = worldLevel;
          return (
            <section key={w.id}>
              {showLevelHeader && (
                <div className="flex items-center gap-3 mb-6 mt-4 first:mt-0">
                  <span className="badge bg-primary-600 text-white text-sm px-3 py-1 font-bold">{worldLevel === 'A0-A1' ? 'A0–A1' : worldLevel}</span>
                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                </div>
              )}
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${isUserLevelWorld ? 'bg-primary-600 text-white' : 'bg-slate-300 dark:bg-slate-600 text-slate-500'}`}>
                  {wi + 1}
                </div>
                <div>
                  <h2 className="font-bold text-lg flex items-center gap-2">
                    {w.title}
                    <span className="badge bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] px-1.5 py-0.5">
                      {worldLevel}
                    </span>
                  </h2>
                  <p className="text-sm text-slate-500">{w.description}</p>
                </div>
                {w.completed && <CheckCircle2 size={20} className="text-emerald-500 ml-auto" />}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {w.lessons.map((l: any) => {
                  const done = l.status === 'COMPLETED';
                  const isNext = l.id === nextLessonId;
                  return (
                    <Link
                      key={l.id}
                      to={`/lesson/${l.id}`}
                      className={`card p-4 text-center transition hover:scale-[1.03] relative ${isNext ? 'ring-2 ring-primary-500' : ''}`}
                    >
                      {isNext && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 badge bg-primary-600 text-white text-[9px] px-1.5 py-0.5 whitespace-nowrap">
                          <Sparkles size={9} className="inline mr-0.5" />{t('world.nextUp')}
                        </span>
                      )}
                      <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-2 ${
                        done ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300'
                        : 'bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-300'
                      }`}>
                        {done ? <CheckCircle2 size={20} /> : <Play size={18} />}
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
          );
          });
        })()}
      </div>

      <div className="card mt-10 p-5 flex items-center gap-3 text-sm text-slate-500">
        <MapPin size={18} className="text-primary-500" />
        {t('world.freeExplore')}
      </div>
    </div>
  );
}
