import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Users, BookOpen, BarChart3, Layers, CheckCircle2 } from 'lucide-react';

const RESOURCES = ['lessons', 'vocabulary', 'grammar', 'facts', 'games'] as const;
type Resource = (typeof RESOURCES)[number];

export function Admin() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'overview' | 'users' | Resource>('overview');
  const [resource, setResource] = useState<Resource>('lessons');

  const { data: stats } = useQuery({ queryKey: ['admin-stats'], queryFn: async () => (await api.get('/admin/stats')).data, enabled: tab === 'overview' });
  const { data: users } = useQuery({ queryKey: ['admin-users'], queryFn: async () => (await api.get('/admin/users')).data, enabled: tab === 'users' });
  const { data: content } = useQuery({
    queryKey: ['admin-content', resource],
    queryFn: async () => (await api.get(`/admin/${resource}`)).data,
    enabled: RESOURCES.includes(tab as Resource),
  });

  const publish = useMutation({
    mutationFn: async ({ res, id }: any) => api.patch(`/admin/${res}/${id}`, { status: 'PUBLISHED' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-content', resource] }),
  });

  const tabs = [
    { id: 'overview', label: t('common.stats'), icon: BarChart3 },
    { id: 'users', label: t('admin.users'), icon: Users },
    ...RESOURCES.map((r) => ({ id: r as string, label: t(`admin.${r}`), icon: BookOpen })),
  ];

  const itemTitle = (item: any) =>
    item.title?.[i18n.language] ?? item.title?.en ?? item.title ?? item.word ?? item.slug ?? item.name ?? item.id;
  const itemStatus = (item: any) => item.status ?? 'PUBLISHED';

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-6 flex items-center gap-2"><Layers className="text-primary-500" /> {t('admin.title')}</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((tb) => (
          <button key={tb.id} onClick={() => setTab(tb.id as any)} className={`badge px-4 py-2 flex items-center gap-2 ${tab === tb.id ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
            <tb.icon size={16} /> {tb.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {['users', 'lessons', 'vocabulary', 'exercises', 'facts', 'games', 'achievements', 'exams'].map((k) => (
              <div key={k} className="card p-5 text-center">
                <div className="text-3xl font-black text-primary-600">{stats[k] ?? 0}</div>
                <div className="text-xs text-slate-500 capitalize">{k}</div>
              </div>
            ))}
          </div>
          <div className="card p-5">
            <div className="font-bold mb-3">{t('admin.recentUsers')}</div>
            <table className="w-full text-sm">
              <tbody>
                {(stats.recentUsers ?? []).map((u: any) => (
                  <tr key={u.id} className="border-b last:border-0 border-slate-100 dark:border-slate-700">
                    <td className="py-2 font-medium">{u.name ?? '—'}</td>
                    <td className="py-2 text-slate-500">{u.email}</td>
                    <td className="py-2 text-right text-slate-500">{u.xp} XP</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-700/50">
              <tr>
                <th className="text-left px-4 py-3">{t('admin.email')}</th>
                <th className="text-left px-4 py-3">{t('admin.name')}</th>
                <th className="text-left px-4 py-3">{t('admin.role')}</th>
                <th className="text-right px-4 py-3">{t('admin.xp')}</th>
                <th className="text-right px-4 py-3">{t('common.level')}</th>
                <th className="text-right px-4 py-3">{t('admin.active')}</th>
              </tr>
            </thead>
            <tbody>
              {(users ?? []).map((u: any) => (
                <tr key={u.id} className="border-t border-slate-100 dark:border-slate-700">
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.name ?? '—'}</td>
                  <td className="px-4 py-3"><span className={`badge ${u.role === 'ADMIN' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40' : 'bg-slate-100 dark:bg-slate-700'}`}>{u.role}</span></td>
                  <td className="px-4 py-3 text-right font-bold">{u.xp}</td>
                  <td className="px-4 py-3 text-right">{u.level}</td>
                  <td className="px-4 py-3 text-right">{u.isActive ? '✓' : '✗'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {RESOURCES.includes(tab as Resource) && (
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            {RESOURCES.map((r) => (
              <button key={r} onClick={() => setResource(r)} className={`badge px-3 py-1.5 ${resource === r ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
                {t(`admin.${r}`)}
              </button>
            ))}
          </div>
          {(content ?? []).slice(0, 100).map((item: any) => {
            const status = itemStatus(item);
            return (
              <div key={item.id} className="card p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold truncate">{itemTitle(item)}</div>
                  <div className="text-xs text-slate-500">{item.slug ?? item.category ?? item.type ?? ''}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`badge ${status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40' : status === 'DRAFT' ? 'bg-slate-100 dark:bg-slate-700' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40'}`}>
                    {status}
                  </span>
                  {status !== 'PUBLISHED' && (
                    <button className="btn-primary !py-1 !px-3 text-sm" onClick={() => publish.mutate({ res: resource, id: item.id })}>
                      <CheckCircle2 size={14} /> {t('admin.published')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {content && content.length === 0 && <p className="text-slate-400">{t('common.loading')}</p>}
        </div>
      )}
    </div>
  );
}
