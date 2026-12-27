import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { Brain, ArrowRight } from 'lucide-react';

const CATEGORY_STYLE: Record<string, { dot: string; label: string }> = {
  NOT_LEARNED: { dot: 'bg-slate-300 dark:bg-slate-600', label: 'map.notLearned' },
  BEGINNER: { dot: 'bg-rose-400', label: 'map.needsPractice' },
  DEVELOPING: { dot: 'bg-orange-400', label: 'map.developing' },
  IMPROVING: { dot: 'bg-sky-400', label: 'map.improving' },
  MASTERED: { dot: 'bg-emerald-500', label: 'map.mastered' },
  EXCELLENT: { dot: 'bg-amber-400', label: 'map.excellent' },
};

export function KnowledgeMap() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const { data, isLoading } = useQuery({
    queryKey: ['knowledge-map', lang],
    queryFn: async () => (await api.get('/adaptive/map', { params: { lang } })).data,
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;
  if (!data) return null;

  const Node = ({ n, to }: { n: any; to?: string }) => {
    const style = CATEGORY_STYLE[n.category] ?? CATEGORY_STYLE.NOT_LEARNED;
    const inner = (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 hover:border-primary-400 transition bg-white dark:bg-slate-800">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${style.dot} ${n.reviewDue ? 'ring-2 ring-rose-400' : ''}`} />
          <span className="font-semibold text-sm flex-1 truncate">{n.label}</span>
          <span className="text-xs font-bold text-slate-500">{n.mastery}%</span>
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
          <div className="h-full rounded-full bg-primary-500" style={{ width: `${n.mastery}%` }} />
        </div>
        <div className="text-[11px] text-slate-400 mt-1.5 flex justify-between">
          <span>{t(style.label)}</span>
          {n.reviewDue && <span className="text-rose-500 font-semibold">{t('map.reviewDue')}</span>}
        </div>
      </div>
    );
    return to ? <Link to={to}>{inner}</Link> : inner;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-2">
        <Brain className="text-primary-500" size={28} />
        <h1 className="text-2xl font-extrabold">{t('map.title')}</h1>
      </div>
      <p className="text-slate-500 mb-6">{t('map.subtitle')}</p>

      <div className="flex flex-wrap gap-3 mb-8 text-xs">
        {Object.entries(CATEGORY_STYLE).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${v.dot}`} /> {t(v.label)}
          </span>
        ))}
      </div>

      <h2 className="font-bold text-lg mb-3">{t('map.grammar')}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
        {data.grammar.map((n: any) => (
          <Node key={n.key} n={n} to={n.slug ? `/grammar/${n.slug}` : undefined} />
        ))}
      </div>

      <h2 className="font-bold text-lg mb-3">{t('map.vocabulary')}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {data.vocabulary.map((n: any) => <Node key={n.key} n={n} />)}
      </div>

      <h2 className="font-bold text-lg mb-3">{t('map.skills')}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {data.skills.map((n: any) => <Node key={n.key} n={n} />)}
      </div>

      <div className="card p-4 mt-8 flex items-center justify-between">
        <p className="text-sm text-slate-500">{t('map.disclaimer')}</p>
        <Link to="/roadmap" className="btn-secondary text-sm shrink-0">
          {t('map.myPath')} <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
