import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import {
  Play, Flame, Star, CheckCircle2, Circle, Clock, RotateCcw,
  BookOpen, Languages, Dumbbell, MessageSquareWarning, GraduationCap,
  Repeat, Languages as WordsIcon,
} from 'lucide-react';

const ITEM_ICONS: Record<string, any> = {
  VOCAB_REVIEW: RotateCcw,
  NEW_VOCAB: Languages,
  GRAMMAR: BookOpen,
  PRACTICE: Dumbbell,
  MISTAKES: MessageSquareWarning,
  ASSESSMENT: GraduationCap,
  WEEKLY_REVIEW: Repeat,
};

export function Dashboard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const { data: plan, isLoading: planLoading } = useQuery({
    queryKey: ['daily-plan', lang],
    queryFn: async () => (await api.get('/adaptive/daily-plan', { params: { lang } })).data,
  });
  const { data: dash } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await api.get('/users/me/dashboard')).data,
  });

  if (planLoading || !plan) {
    return <div className="flex justify-center py-20 text-slate-400">{t('common.loading')}</div>;
  }

  const user = dash?.user;
  const stats = dash?.stats ?? {};
  const firstOpen = plan.items.find((i: any) => !i.done);
  const startHref = firstOpen?.href ?? '/roadmap';
  const name = user?.name?.split(' ')[0] ?? '';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Primary question: what should I learn today? */}
      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold">
              {name ? `${t('dashboard.welcome')}, ${name}` : t('plan.title')}
            </h1>
            <p className="text-slate-500 mt-1">
              {user?.level ?? 'A0'}
              {plan.mode === 'INTENSIVE' && (
                <span className="ml-2 badge bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
                  {t('dashboard.modeIntensive')}
                </span>
              )}{' '}
              • {plan.goalMinutes} {t('common.minutes')} •{' '}
              {plan.doneCount}/{plan.totalCount} {t('plan.done')}
            </p>
          </div>
          <Link
            to={startHref}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 text-white font-bold px-6 py-3 hover:bg-primary-700 transition shadow"
          >
            <Play size={20} /> {t('plan.startToday')}
          </Link>
        </div>
      </div>

      {/* Today's plan */}
      <div className="card p-5">
        <h2 className="font-bold text-lg mb-1">{t('plan.title')}</h2>
        <p className="text-sm text-slate-500 mb-4">{t('plan.subtitle', { minutes: plan.goalMinutes })}</p>
        <div className="space-y-2">
          {plan.items.map((item: any, idx: number) => {
            const Icon = ITEM_ICONS[item.type] ?? Circle;
            const detail = item.detail ?? {};
            const meta =
              item.type === 'VOCAB_REVIEW'
                ? t('plan.detail.vocabReview', { due: detail.dueWords ?? 0 })
                : item.type === 'NEW_VOCAB'
                  ? t('plan.detail.newVocab', { learned: detail.learned ?? 0, target: detail.target ?? 0 })
                  : item.type === 'MISTAKES' && detail.open > 0
                    ? t('plan.detail.mistakes', { count: detail.open })
                    : detail.lessonTitle ?? null;
            return (
              <Link
                key={item.type}
                to={item.href}
                className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                  item.done
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-900/10'
                    : 'border-slate-200 dark:border-slate-700 hover:border-primary-400'
                }`}
              >
                {item.done ? (
                  <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
                ) : (
                  <Icon size={20} className="text-primary-500 shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className={`font-semibold text-sm ${item.done ? 'line-through text-slate-400' : ''}`}>
                    {idx + 1}. {t(item.titleKey)}
                  </div>
                  {meta && <div className="text-xs text-slate-500 truncate">{meta}</div>}
                </div>
                <span className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
                  <Clock size={12} /> {item.minutes} {t('common.minutes')}
                </span>
                {!item.done && (
                  <span className="text-xs font-semibold text-primary-600 shrink-0">{t('common.start')} →</span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Compact status strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center">
        <div className="card p-4">
          <div className="font-bold text-lg">{user?.level ?? 'A0'}</div>
          <div className="text-xs text-slate-500">{t('common.level')}</div>
        </div>
        <div className="card p-4">
          <Flame className="mx-auto text-orange-500 mb-1" size={20} />
          <div className="font-bold text-lg">{user?.streak?.current ?? 0}</div>
          <div className="text-xs text-slate-500">{t('common.streak')}</div>
        </div>
        <div className="card p-4">
          <Star className="mx-auto text-amber-500 mb-1" size={20} />
          <div className="font-bold text-lg">{user?.xp ?? 0}</div>
          <div className="text-xs text-slate-500">{t('common.xp')}</div>
        </div>
        <div className="card p-4">
          <RotateCcw className="mx-auto text-rose-500 mb-1" size={20} />
          <div className="font-bold text-lg">{stats?.reviewsDue ?? 0}</div>
          <div className="text-xs text-slate-500">{t('dashboard.reviewsDue')}</div>
        </div>
        <div className="card p-4">
          <WordsIcon className="mx-auto text-sky-500 mb-1" size={20} />
          <div className="font-bold text-lg">
            {plan.items.find((i: any) => i.type === 'NEW_VOCAB')?.detail?.learned ?? 0}
          </div>
          <div className="text-xs text-slate-500">{t('dashboard.wordsToday')}</div>
        </div>
      </div>
    </div>
  );
}
