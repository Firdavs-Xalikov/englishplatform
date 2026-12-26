import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { useAuth } from '../store/auth';
import { Zap, Flame, BookOpen, Coins, Edit3, Save, Download, Trash2 } from 'lucide-react';
import { useState } from 'react';

export function Profile() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const { user, setUser, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [nativeLang, setNativeLang] = useState('ru');
  const [dailyGoal, setDailyGoal] = useState(10);

  const { data: me } = useQuery({
    queryKey: ['me-full'],
    queryFn: async () => (await api.get('/users/me')).data,
  });
  const { data: stats } = useQuery({
    queryKey: ['gamification-stats'],
    queryFn: async () => (await api.get('/gamification/stats')).data,
  });

  const profile = me?.profile;
  const currentGoal = profile?.dailyGoalMinutes ?? dailyGoal;

  const update = useMutation({
    mutationFn: async () => {
      await api.patch('/users/me', { name });
      await api.patch('/users/me/onboarding', { nativeLanguage: nativeLang, dailyGoalMinutes: dailyGoal });
    },
    onSuccess: async () => {
      const r = await api.get('/users/me');
      setUser(r.data);
      qc.invalidateQueries();
      setEditing(false);
    },
  });

  const exportData = async () => {
    const r = await api.get('/users/me/export', { responseType: 'blob' });
    const url = URL.createObjectURL(r.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ushd-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteAccount = async () => {
    if (!confirm(t('profile.deleteConfirm'))) return;
    await api.delete('/users/me');
    logout();
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-8">{t('profile.title')}</h1>

      <div className="card p-6 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-primary-600 text-white flex items-center justify-center text-2xl font-bold">
            {(me?.name ?? user?.name ?? '?')[0].toUpperCase()}
          </div>
          <div className="flex-1">
            {editing ? (
              <input className="input !py-1 mb-1" value={name} onChange={(e) => setName(e.target.value)} aria-label={t('profile.editName')} />
            ) : (
              <div className="font-bold text-xl">{me?.name ?? '—'}</div>
            )}
            <div className="text-sm text-slate-500">{me?.email ?? user?.email}</div>
            <div className="text-xs text-slate-400 mt-0.5">
              {t('profile.memberSince')}: {me?.createdAt ? new Date(me.createdAt).toLocaleDateString(i18n.language) : '—'} • {t('profile.level')}: {me?.level ?? 'A0'}
            </div>
          </div>
          <button className="btn-ghost !py-1.5" onClick={() => {
            if (!editing) {
              setName(me?.name ?? '');
              setNativeLang(profile?.nativeLanguage ?? 'ru');
              setDailyGoal(profile?.dailyGoalMinutes ?? 10);
            }
            setEditing(!editing);
          }} aria-label={t('common.edit')}>
            {editing ? <Save size={16} /> : <Edit3 size={16} />}
          </button>
        </div>

        {editing && (
          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            <div>
              <label className="label">{t('profile.nativeLanguage')}</label>
              <select className="input" value={nativeLang} onChange={(e) => setNativeLang(e.target.value)}>
                <option value="ru">Русский</option>
                <option value="uz">O'zbek</option>
                <option value="en">English</option>
              </select>
            </div>
            <div>
              <label className="label">{t('profile.dailyGoal')}</label>
              <select className="input" value={dailyGoal} onChange={(e) => setDailyGoal(Number(e.target.value))}>
                {[5, 10, 15, 20, 30].map((m) => <option key={m} value={m}>{m} min</option>)}
              </select>
            </div>
          </div>
        )}
        {!editing && (
          <div className="text-sm text-slate-500">
            {t('profile.nativeLanguage')}: {profile?.nativeLanguage ?? '—'} • {t('profile.dailyGoal')}: {currentGoal} min
            {profile?.ageGroup && <> • {t('profile.ageGroup')}: {profile.ageGroup}</>}
          </div>
        )}
        {editing && <button className="btn-primary" onClick={() => update.mutate()} disabled={update.isPending}>{t('common.save')}</button>}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { icon: Zap, label: t('stats.totalXp'), value: stats?.xp ?? user?.xp ?? 0, color: 'text-amber-500' },
          { icon: Flame, label: t('stats.streak'), value: stats?.streak?.current ?? 0, color: 'text-orange-500' },
          { icon: BookOpen, label: t('stats.wordsLearned'), value: stats?.wordsLearned ?? 0, color: 'text-emerald-500' },
          { icon: Coins, label: t('common.coins'), value: stats?.coins ?? user?.coins ?? 0, color: 'text-yellow-500' },
        ].map((c, i) => (
          <div key={i} className="card p-4 text-center">
            <c.icon className={`mx-auto mb-1 ${c.color}`} size={20} />
            <div className="text-xl font-black">{c.value}</div>
            <div className="text-xs text-slate-500">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <div className="font-bold mb-3 text-rose-600">{t('profile.danger')}</div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary !py-2" onClick={exportData}><Download size={16} /> {t('profile.exportData')}</button>
          <button className="btn-secondary !py-2 !text-rose-600" onClick={deleteAccount}><Trash2 size={16} /> {t('profile.deleteAccount')}</button>
        </div>
      </div>
    </div>
  );
}
