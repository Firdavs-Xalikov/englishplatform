import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Users, Trophy, UserPlus, Check, X, Crown, Search } from 'lucide-react';

export function Social() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'friends' | 'leaderboard'>('friends');
  const [query, setQuery] = useState('');

  const { data: friendsData } = useQuery({ queryKey: ['friends'], queryFn: async () => (await api.get('/social/friends')).data });
  const { data: results } = useQuery({
    queryKey: ['user-search', query],
    queryFn: async () => (await api.get('/social/users/search', { params: { q: query } })).data,
    enabled: query.trim().length >= 2,
  });
  const { data: leaderboard } = useQuery({ queryKey: ['leaderboard'], queryFn: async () => (await api.get('/social/leaderboard')).data });

  const sendRequest = useMutation({
    mutationFn: async (userId: string) => api.post('/social/friends/request', { userId }),
    onSuccess: () => { setQuery(''); qc.invalidateQueries({ queryKey: ['friends'] }); },
  });
  const remove = useMutation({
    mutationFn: async (id: string) => api.post(`/social/friends/${id}/remove`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['friends'] }),
  });

  const friends = friendsData?.friends ?? [];
  const incoming = friendsData?.incoming ?? [];
  const outgoing = friendsData?.outgoing ?? [];

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-6">{t('social.title')}</h1>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('friends')} className={`badge px-4 py-2 flex items-center gap-2 ${tab === 'friends' ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
          <Users size={16} /> {t('social.friends')}
        </button>
        <button onClick={() => setTab('leaderboard')} className={`badge px-4 py-2 flex items-center gap-2 ${tab === 'leaderboard' ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
          <Trophy size={16} /> {t('social.leaderboard')}
        </button>
      </div>

      {tab === 'friends' ? (
        <div className="space-y-4">
          <div className="card p-4">
            <label className="label flex items-center gap-2"><Search size={14} /> {t('social.addFriend')}</label>
            <div className="flex gap-2">
              <input className="input flex-1" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('social.searchUsers')} />
            </div>
            {query.trim().length >= 2 && (
              <div className="mt-3 space-y-1">
                {(results ?? []).length === 0 && <p className="text-sm text-slate-400 py-2">{t('social.noFriends')}</p>}
                {(results ?? []).map((u: any) => (
                  <div key={u.id} className="flex items-center justify-between py-2 border-b last:border-0 border-slate-100 dark:border-slate-700">
                    <div>
                      <div className="font-medium">{u.name ?? '—'}</div>
                      <div className="text-xs text-slate-500">Lv {u.level} • {u.xp} XP</div>
                    </div>
                    <button className="btn-primary !py-1.5 !px-3 text-sm" onClick={() => sendRequest.mutate(u.id)}>
                      <UserPlus size={14} /> {t('social.sendRequest')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {incoming.length > 0 && (
            <div className="card p-4">
              <div className="font-bold mb-2">{t('social.requests')}</div>
              {incoming.map((f: any) => (
                <div key={f.id} className="flex items-center justify-between py-2 border-b last:border-0 border-slate-100 dark:border-slate-700">
                  <span className="font-medium">{f.user?.name ?? '—'}</span>
                  <div className="flex gap-2">
                    <button onClick={() => api.post(`/social/friends/${f.id}/accept`).then(() => qc.invalidateQueries({ queryKey: ['friends'] }))} className="btn-primary !py-1 !px-3 text-sm"><Check size={14} /> {t('social.accept')}</button>
                    <button onClick={() => remove.mutate(f.id)} className="btn-secondary !py-1 !px-3 text-sm"><X size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {outgoing.length > 0 && (
            <div className="card p-4">
              <div className="font-bold mb-2">{t('social.pending')}</div>
              {outgoing.map((f: any) => (
                <div key={f.id} className="flex items-center justify-between py-2 text-sm text-slate-500">
                  <span>{f.user?.name ?? '—'}</span>
                  <span className="badge bg-slate-100 dark:bg-slate-700">{t('social.pending')}</span>
                </div>
              ))}
            </div>
          )}

          <div className="card p-4">
            <div className="font-bold mb-2">{t('social.yourFriends')}</div>
            {friends.length === 0 ? (
              <p className="text-slate-400 text-sm py-4 text-center">{t('social.noFriends')}</p>
            ) : friends.map((f: any) => (
              <div key={f.id} className="flex items-center justify-between py-2 border-b last:border-0 border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 flex items-center justify-center font-bold">
                    {(f.user?.name ?? '?')[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="font-medium">{f.user?.name ?? '—'}</div>
                    <div className="text-xs text-slate-500">Lv {f.user?.level} • {f.user?.xp} XP</div>
                  </div>
                </div>
                <button onClick={() => remove.mutate(f.id)} className="btn-ghost !py-1 !px-2 text-sm text-rose-500">{t('social.remove')}</button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="text-left px-4 py-3">{t('social.rank')}</th>
                <th className="text-left px-4 py-3">{t('social.player')}</th>
                <th className="text-left px-4 py-3">{t('common.level')}</th>
                <th className="text-right px-4 py-3">{t('social.xp')}</th>
                <th className="text-right px-4 py-3">{t('social.streak')}</th>
              </tr>
            </thead>
            <tbody>
              {(leaderboard ?? []).map((u: any) => (
                <tr key={u.rank} className={`border-t border-slate-100 dark:border-slate-700 ${u.isMe ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}>
                  <td className="px-4 py-3 font-bold">
                    {u.rank <= 3 ? <Crown size={18} className={u.rank === 1 ? 'text-amber-500' : 'text-slate-400'} /> : u.rank}
                  </td>
                  <td className="px-4 py-3 font-medium">{u.name ?? '—'}{u.isMe ? ' (you)' : ''}</td>
                  <td className="px-4 py-3">{u.level}</td>
                  <td className="px-4 py-3 text-right font-bold text-primary-600">{u.xp}</td>
                  <td className="px-4 py-3 text-right">🔥 {u.streak}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!leaderboard || leaderboard.length === 0) && <p className="text-slate-400 text-sm p-6 text-center">{t('social.emptyLeaderboard')}</p>}
        </div>
      )}
    </div>
  );
}
