import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Play, Gamepad2 } from 'lucide-react';

const GAME_ICONS: Record<string, string> = {
  WORD_MATCH: '🔤', MEMORY: '🃏', SENTENCE_BUILDER: '🧩', GRAMMAR_DETECTIVE: '🔍',
  MISSING_WORD: '✏️', VOCAB_BATTLE: '⚔️', SPEED_TRANSLATION: '⚡', WORD_PUZZLE: '🔠',
  PICTURE_QUIZ: '🖼️', LISTENING: '🎧', GRAMMAR_BOSS: '👑', WORD_MAZE: '🌀',
  PRONUNCIATION: '🎤', CONVERSATION: '💬', STORY: '📖',
};

export function Games() {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['games', i18n.language],
    queryFn: async () => (await api.get('/content/games')).data,
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-1">{t('gamesPage.title')}</h1>
      <p className="text-slate-500 mb-8">{t('gamesPage.subtitle')}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(data ?? []).map((g: any) => (
          <Link key={g.id} to={`/games/${g.slug}`} className="card p-5 hover:border-primary-400 hover:shadow-md transition group">
            <div className="flex items-start justify-between mb-3">
              <div className="text-3xl">{GAME_ICONS[g.type] ?? '🎮'}</div>
              <div className="text-right text-xs text-slate-500">
                <div>+{g.xpReward} XP</div>
                <div>+{g.coinReward} {t('common.coins')}</div>
              </div>
            </div>
            <div className="font-bold text-lg group-hover:text-primary-600 transition">{g.title}</div>
            <div className="text-sm text-slate-500 line-clamp-2">{g.description}</div>
            <div className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-600">
              <Play size={14} /> {t('gamesPage.play')}
            </div>
          </Link>
        ))}
      </div>
      {(!data || data.length === 0) && (
        <div className="text-center py-20 text-slate-400"><Gamepad2 className="mx-auto mb-2" /> {t('common.loading')}</div>
      )}
    </div>
  );
}
