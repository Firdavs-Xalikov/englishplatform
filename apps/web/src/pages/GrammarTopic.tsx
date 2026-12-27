import { useParams, Link } from 'react-router-dom';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { AiTeacher } from '../components/AiTeacher';
import { ArrowLeft, AlertTriangle, Lightbulb, Bot } from 'lucide-react';

export function GrammarTopic() {
  const { slug } = useParams();
  const [askSignal, setAskSignal] = useState(0);
  const { t, i18n } = useTranslation();
  const { data: topic, isLoading } = useQuery({
    queryKey: ['grammar-topic', slug, i18n.language],
    queryFn: async () => (await api.get(`/content/grammar/${slug}`)).data,
  });
  const { data: courses } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => (await api.get('/content/courses')).data,
  });

  if (isLoading || !topic) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  // lessons don't expose grammar slug in the courses payload; practice links live in world lessons
  void courses;

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/grammar" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary-600 mb-4">
        <ArrowLeft size={16} /> {t('common.back')}
      </Link>
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-2xl font-extrabold">{topic.title}</h1>
          <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300">{topic.level}</span>
        </div>

        <h2 className="font-bold text-sm uppercase tracking-wide text-slate-400 mb-2">{t('grammarPage.explanation')}</h2>
        <p className="text-slate-700 dark:text-slate-300 mb-5">{topic.explanation}</p>

        {topic.formula && (
          <>
            <h2 className="font-bold text-sm uppercase tracking-wide text-slate-400 mb-2">{t('grammarPage.formula')}</h2>
            <div className="rounded-xl bg-primary-50 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-800 p-4 font-mono text-primary-900 dark:text-primary-100 mb-5">
              {topic.formula}
            </div>
          </>
        )}

        <h2 className="font-bold text-sm uppercase tracking-wide text-slate-400 mb-2">{t('grammarPage.examples')}</h2>
        <div className="space-y-2 mb-5">
          {(topic.examples ?? []).map((ex: any, i: number) => (
            <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
              <div className="font-semibold">{ex.en}</div>
              <div className="text-sm text-slate-500">{ex.translation}</div>
            </div>
          ))}
        </div>

        {(topic.commonMistakes ?? []).length > 0 && (
          <>
            <h2 className="font-bold text-sm uppercase tracking-wide text-slate-400 mb-2 flex items-center gap-1">
              <AlertTriangle size={14} className="text-amber-500" /> {t('grammarPage.mistakes')}
            </h2>
            <div className="space-y-2 mb-5">
              {topic.commonMistakes.map((m: any, i: number) => (
                <div key={i} className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-3 text-sm">
                  <div><span className="line-through text-rose-500">{m.wrong}</span> → <b className="text-emerald-600">{m.right}</b></div>
                  <div className="text-slate-500 mt-1">{m.explanation}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {topic.summary && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-4 flex gap-2">
            <Lightbulb size={18} className="text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-sm">{t('grammarPage.summary')}</div>
              <div className="text-sm">{topic.summary}</div>
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-3 mt-4">
        <Link to="/roadmap" className="btn-primary inline-flex">{t('grammarPage.practice')} →</Link>
        <button
          onClick={() => setAskSignal((n) => n + 1)}
          className="btn-ghost inline-flex items-center gap-2"
        >
          <Bot size={16} /> {t('aiTeacher.askAbout', { topic: topic.title })}
        </button>
      </div>
      <AiTeacher grammarSlug={slug} openSignal={askSignal} />
    </div>
  );
}
