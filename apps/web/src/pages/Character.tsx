import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Palette, Save } from 'lucide-react';

const SKIN_TONES = ['#f5d0b0', '#e8b88a', '#c98d5f', '#8d5524', '#5c3a21'];
const HAIR_COLORS = ['#2d2d2d', '#6b4423', '#b5651d', '#d4af37', '#c0392b', '#7d3c98'];
const OUTFITS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#0ea5e9', '#8b5cf6'];

export function Character() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: character, isLoading } = useQuery({
    queryKey: ['character'],
    queryFn: async () => (await api.get('/gamification/character')).data,
  });
  const [form, setForm] = useState<{ name: string; look: any } | null>(null);
  const current = form ?? {
    name: character?.name ?? 'Explorer',
    look: character?.look ?? {},
  };
  const look = current.look ?? {};

  const save = useMutation({
    mutationFn: async (data: any) => api.post('/gamification/character', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['character'] }),
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  const setLook = (k: string, v: string) => setForm({ name: current.name, look: { ...look, [k]: v } });

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-1">{t('characterPage.title')}</h1>
      <p className="text-slate-500 mb-8">{t('characterPage.subtitle')}</p>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-8 flex items-center justify-center">
          <svg width="200" height="240" viewBox="0 0 200 240">
            <ellipse cx="100" cy="200" rx="55" ry="45" fill={look.outfitColor ?? '#6366f1'} />
            <circle cx="100" cy="90" r="55" fill={look.skinTone ?? '#f5d0b0'} />
            <path d="M45 80 Q50 30 100 30 Q150 30 155 80 Q140 55 100 55 Q60 55 45 80" fill={look.hairColor ?? '#2d2d2d'} />
            <circle cx="80" cy="90" r="6" fill="#1e293b" />
            <circle cx="120" cy="90" r="6" fill="#1e293b" />
            <path d="M85 115 Q100 130 115 115" stroke="#1e293b" strokeWidth="4" fill="none" strokeLinecap="round" />
          </svg>
          <div className="ml-4 text-sm text-slate-500">
            <div className="font-bold text-lg text-slate-800 dark:text-slate-100">{current.name}</div>
            <div>{t('characterPage.level')}: {character?.level ?? 1}</div>
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <div>
            <label className="label">{t('characterPage.name')}</label>
            <input className="input" value={current.name} onChange={(e) => setForm({ name: e.target.value, look })} maxLength={30} />
          </div>
          <div>
            <label className="label flex items-center gap-2"><Palette size={14} /> {t('characterPage.skinTone')}</label>
            <div className="flex gap-2 flex-wrap">
              {SKIN_TONES.map((c) => (
                <button key={c} onClick={() => setLook('skinTone', c)} className={`w-9 h-9 rounded-full border-2 ${look.skinTone === c ? 'border-slate-800' : 'border-transparent'}`} style={{ background: c }} aria-label={c} />
              ))}
            </div>
          </div>
          <div>
            <label className="label">{t('characterPage.hairColor')}</label>
            <div className="flex gap-2 flex-wrap">
              {HAIR_COLORS.map((c) => (
                <button key={c} onClick={() => setLook('hairColor', c)} className={`w-9 h-9 rounded-full border-2 ${look.hairColor === c ? 'border-slate-800' : 'border-transparent'}`} style={{ background: c }} aria-label={c} />
              ))}
            </div>
          </div>
          <div>
            <label className="label">{t('characterPage.outfitColor')}</label>
            <div className="flex gap-2 flex-wrap">
              {OUTFITS.map((c) => (
                <button key={c} onClick={() => setLook('outfitColor', c)} className={`w-9 h-9 rounded-full border-2 ${look.outfitColor === c ? 'border-slate-800' : 'border-transparent'}`} style={{ background: c }} aria-label={c} />
              ))}
            </div>
          </div>
          <button className="btn-primary w-full" onClick={() => save.mutate({ name: current.name, look })} disabled={save.isPending}>
            <Save size={16} /> {t('characterPage.save')}
          </button>
        </div>
      </div>
    </div>
  );
}
