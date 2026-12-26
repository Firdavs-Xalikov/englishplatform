import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Home, TreePine, Flower2, Library, Save } from 'lucide-react';

const DECORATIONS = [
  { id: 'house', icon: Home, label: 'House' },
  { id: 'tree', icon: TreePine, label: 'Tree' },
  { id: 'garden', icon: Flower2, label: 'Garden' },
  { id: 'library', icon: Library, label: 'Library' },
];

export function WorldDecor() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: world } = useQuery({
    queryKey: ['world-decor'],
    queryFn: async () => (await api.get('/gamification/world')).data,
  });
  const decor: Record<string, boolean> = world?.decor ?? {};
  const [local, setLocal] = useState<Record<string, boolean> | null>(null);
  const current = local ?? decor;

  const save = useMutation({
    mutationFn: async (d: any) => api.post('/gamification/world/decor', { decor: d }),
    onSuccess: () => { setLocal(null); qc.invalidateQueries({ queryKey: ['world-decor'] }); },
  });

  const toggle = (id: string) => setLocal({ ...current, [id]: !current[id] });

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-1">{t('worldDecor.title')}</h1>
      <p className="text-slate-500 mb-8">{t('worldDecor.subtitle')}</p>

      {/* Island preview */}
      <div className="card p-8 mb-6 bg-gradient-to-b from-sky-100 to-emerald-100 dark:from-sky-900/30 dark:to-emerald-900/20">
        <svg viewBox="0 0 400 220" className="w-full">
          <ellipse cx="200" cy="190" rx="180" ry="40" fill="#86efac" />
          <ellipse cx="200" cy="185" rx="150" ry="30" fill="#4ade80" />
          {current.house && <g><rect x="170" y="120" width="60" height="50" rx="4" fill="#f59e0b" /><path d="M165 122 L200 95 L235 122 Z" fill="#dc2626" /><rect x="192" y="145" width="16" height="25" fill="#92400e" /></g>}
          {current.tree && <g><rect x="95" y="140" width="10" height="40" fill="#78350f" /><circle cx="100" cy="125" r="28" fill="#16a34a" /><circle cx="80" cy="135" r="18" fill="#22c55e" /><circle cx="120" cy="135" r="18" fill="#22c55e" /></g>}
          {current.garden && <g>{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={240 + i * 25} cy={165 - (i % 2) * 8} r="7" fill={['#ec4899', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'][i]} />)}</g>}
          {current.library && <g><rect x="290" y="125" width="55" height="55" rx="4" fill="#6366f1" /><rect x="300" y="135" width="35" height="12" fill="#fbbf24" /><rect x="300" y="152" width="35" height="12" fill="#fbbf24" /><rect x="312" y="170" width="12" height="10" fill="#312e81" /></g>}
        </svg>
      </div>

      <div className="card p-5">
        <div className="font-bold mb-3">{t('worldDecor.owned')}</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {DECORATIONS.map((d) => (
            <button key={d.id} onClick={() => toggle(d.id)}
              className={`card p-4 text-center transition ${current[d.id] ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20' : 'opacity-50'}`}>
              <d.icon size={28} className="mx-auto mb-2 text-primary-500" />
              <div className="text-sm font-semibold">{d.label}</div>
              <div className="text-xs text-slate-500">{current[d.id] ? '✓' : t('worldDecor.place')}</div>
            </button>
          ))}
        </div>
        <button className="btn-primary mt-4" onClick={() => save.mutate(current)} disabled={save.isPending}>
          <Save size={16} /> {t('common.save')}
        </button>
        <p className="text-xs text-slate-400 mt-2">{t('worldDecor.unlockHint')}</p>
      </div>
    </div>
  );
}
