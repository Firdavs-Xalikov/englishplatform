import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { BookOpen, ChevronRight } from 'lucide-react';

export function GrammarAcademy() {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['grammar', i18n.language],
    queryFn: async () => (await api.get('/content/grammar')).data,
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-1">{t('grammarPage.title')}</h1>
      <p className="text-slate-500 mb-8">{t('grammarPage.subtitle')}</p>
      <div className="space-y-3">
        {data?.map((topic: any) => (
          <Link key={topic.id} to={`/grammar/${topic.slug}`} className="card p-5 flex items-center gap-4 hover:border-primary-400 transition group">
            <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 flex items-center justify-center shrink-0">
              <BookOpen size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold">{topic.title}</div>
              <div className="text-sm text-slate-500 line-clamp-1">{topic.explanation}</div>
            </div>
            <span className="badge bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">{topic.level}</span>
            <ChevronRight size={18} className="text-slate-400 group-hover:text-primary-500" />
          </Link>
        ))}
      </div>
    </div>
  );
}
