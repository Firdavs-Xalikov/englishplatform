import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { Map as MapIcon, Play, CheckCircle2, Lock, AlertTriangle, ArrowRight } from 'lucide-react';

export function Roadmap() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const { data: roadmap, isLoading } = useQuery({
    queryKey: ['roadmap', lang],
    queryFn: async () => (await api.get('/adaptive/roadmap', { params: { lang } })).data,
  });
  const { data: next } = useQuery({
    queryKey: ['adaptive-next'],
    queryFn: async () => (await api.get('/adaptive/next')).data,
  });
  const { data: gaps } = useQuery({
    queryKey: ['adaptive-gaps'],
    queryFn: async () => (await api.get('/adaptive/gaps')).data,
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;
  if (!roadmap) return null;

  // first uncompleted lesson in the student's level = "current" position
  const currentId = useMemo(() => {
    for (const m of roadmap.modules) {
      if (!m.inSelectedLevel) continue;
      const l = m.lessons.find((x: any) => !x.completed);
      if (l) return l.id;
    }
    return null;
  }, [roadmap]);
  const currentRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center' });
  }, [roadmap]);

  const nextHref =
    next?.kind === 'LESSON' || next?.kind === 'PRACTICE' || next?.kind === 'REVISION'
      ? `/lesson/${next.lessonId}`
      : next?.kind === 'REVIEW'
        ? '/review'
        : next?.kind === 'EXAM'
          ? '/exams'
          : '/roadmap';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <MapIcon className="text-primary-500" size={26} /> {t('roadmap.title')}
          </h1>
          <p className="text-slate-500">
            {t('roadmap.level')}: <b>{roadmap.level}</b>
            {!roadmap.contentAvailable && <span className="ml-2 text-amber-600 text-sm">({t('roadmap.inDevelopment')})</span>}
          </p>
          {(() => {
            const levelModules = roadmap.modules.filter((m: any) => m.inSelectedLevel);
            const total = levelModules.reduce((s: number, m: any) => s + m.lessons.length, 0);
            const done = levelModules.reduce((s: number, m: any) => s + m.lessons.filter((l: any) => l.completed).length, 0);
            const mins = levelModules.reduce((s: number, m: any) => s + m.lessons.filter((l: any) => !l.completed).reduce((a: number, l: any) => a + (l.estimatedMinutes ?? 0), 0), 0);
            return total > 0 ? (
              <p className="text-xs text-slate-400 mt-1">
                {t('roadmap.remaining', { count: total - done })} · ~{mins} {t('roadmap.minutes')}
              </p>
            ) : null;
          })()}
        </div>
        {next && (
          <Link to={nextHref} className="btn-primary">
            <Play size={16} /> {t('roadmap.continueJourney')}
          </Link>
        )}
      </div>

      {next && (
        <div className="card p-4 mb-6 flex items-center gap-3 bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800">
          <ArrowRight className="text-primary-500 shrink-0" size={20} />
          <div className="text-sm">
            <span className="font-semibold">{t(`roadmap.reasons.${next.reason}`)}</span>
            {next.weakTopic && <span className="text-slate-500"> — {next.weakTopic}</span>}
            {next.prerequisite && <span className="text-slate-500"> → {next.prerequisite}</span>}
          </div>
        </div>
      )}

      {gaps?.missingPrerequisites?.length > 0 && (
        <div className="card p-4 mb-6">
          <h2 className="font-bold flex items-center gap-2 mb-2">
            <AlertTriangle size={18} className="text-amber-500" /> {t('roadmap.gaps')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {gaps.missingPrerequisites.map((g: any) => (
              <Link key={g.slug} to={`/grammar/${g.slug}`} className="badge bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 hover:bg-amber-100">
                {g.slug} · {g.mastery}%
              </Link>
            ))}
          </div>
        </div>
      )}

      {roadmap.modules.map((m: any) => (
        <div key={m.worldId} className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <h2 className="font-bold text-lg">{m.title}</h2>
            <span className="badge bg-slate-100 dark:bg-slate-800 text-slate-500">{m.level}</span>
            {!m.inSelectedLevel && (
              <span className="badge bg-slate-50 dark:bg-slate-800/50 text-slate-400">{t('roadmap.otherLevel')}</span>
            )}
          </div>
          <div className="space-y-2">
            {m.lessons.map((l: any) => (
              <Link
                key={l.id}
                ref={l.id === currentId ? currentRef : undefined}
                to={`/lesson/${l.id}`}
                className={`card-sm flex items-center gap-3 p-3 transition hover:border-primary-400 ${
                  l.id === currentId
                    ? 'border-primary-400 ring-2 ring-primary-200 dark:ring-primary-900'
                    : l.completed
                      ? 'opacity-70'
                      : ''
                }`}
              >
                {l.completed ? (
                  <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
                ) : l.type === 'CHECKPOINT' ? (
                  <Lock size={20} className="text-amber-500 shrink-0" />
                ) : (
                  <Play size={20} className="text-primary-500 shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{l.title}</div>
                  <div className="text-xs text-slate-400">
                    {l.type}
                    {l.estimatedMinutes ? ` · ~${l.estimatedMinutes} min` : ''}
                    {l.topicMastery != null && ` · ${t('roadmap.mastery')}: ${l.topicMastery}%`}
                  </div>
                </div>
                {l.topicMastery != null && (
                  <div className="w-16 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0">
                    <div className="h-full bg-primary-500" style={{ width: `${l.topicMastery}%` }} />
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      ))}

      {!roadmap.contentAvailable && (
        <div className="card p-6 text-center text-slate-500">
          {t('roadmap.noContent', { level: roadmap.level })}
        </div>
      )}
    </div>
  );
}
