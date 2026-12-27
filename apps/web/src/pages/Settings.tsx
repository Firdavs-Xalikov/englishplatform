import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Globe, Sun, Moon, Shield, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { setLanguage } from '../i18n';

export function Settings() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('theme') as any) ?? 'light');
  const [reducedMotion, setReducedMotion] = useState(localStorage.getItem('reduced-motion') === '1');
  const [fontSize, setFontSize] = useState(localStorage.getItem('font-size') ?? 'md');

  const { data: me } = useQuery({ queryKey: ['me-full'], queryFn: async () => (await api.get('/users/me')).data });
  const serverSettings = me?.settings ?? {};

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
    localStorage.setItem('reduced-motion', reducedMotion ? '1' : '0');
  }, [reducedMotion]);
  useEffect(() => {
    document.documentElement.style.fontSize = fontSize === 'lg' ? '18px' : fontSize === 'sm' ? '14px' : '16px';
    localStorage.setItem('font-size', fontSize);
  }, [fontSize]);

  const saveSettings = useMutation({
    mutationFn: async (data: Record<string, string>) => api.patch('/users/me/settings', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me-full'] }),
  });

  const setLang = (l: string) => {
    setLanguage(l);
    saveSettings.mutate({ uiLanguage: l });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-8">{t('settings.title')}</h1>

      <div className="space-y-4">
        <div className="card p-5">
          <div className="font-bold mb-3 flex items-center gap-2"><Globe size={18} className="text-primary-500" /> {t('settings.language')}</div>
          <div className="flex gap-2">
            {(['en', 'ru', 'uz'] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)}
                className={`badge px-4 py-2 ${i18n.language === l ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
                {l === 'en' ? 'English' : l === 'ru' ? 'Русский' : "O'zbek"}
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="font-bold mb-3 flex items-center gap-2">{theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />} {t('settings.theme')}</div>
          <div className="flex gap-2">
            {(['light', 'dark'] as const).map((th) => (
              <button key={th} onClick={() => { setTheme(th); saveSettings.mutate({ theme: th }); }}
                className={`badge px-4 py-2 ${theme === th ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
                {th === 'light' ? t('settings.light') : t('settings.dark')}
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="font-bold mb-3">{t('settings.accessibility')}</div>
          <label className="flex items-center gap-3 py-2 cursor-pointer">
            <input type="checkbox" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} className="w-4 h-4" />
            <span className="text-sm">{t('settings.reducedMotion')}</span>
          </label>
          <div className="flex items-center gap-3 py-2">
            <span className="text-sm">{t('settings.fontSize')}</span>
            <select className="input !w-auto !py-1" value={fontSize}
              onChange={(e) => { setFontSize(e.target.value); saveSettings.mutate({ fontSize: e.target.value }); }}>
              <option value="sm">{t('settings.small')}</option>
              <option value="md">{t('settings.medium')}</option>
              <option value="lg">{t('settings.large')}</option>
            </select>
          </div>
        </div>

        <div className="card p-5">
          <div className="font-bold mb-3 flex items-center gap-2"><Volume2 size={18} className="text-primary-500" /> {t('settings.sound')}</div>
          <label className="flex items-center gap-3 py-2 cursor-pointer">
            <input type="checkbox" defaultChecked={serverSettings.soundEnabled !== false && serverSettings.soundEnabled !== 'false'}
              onChange={(e) => saveSettings.mutate({ soundEnabled: String(e.target.checked) })} className="w-4 h-4" />
            <span className="text-sm">{t('settings.sound')}</span>
          </label>
          <label className="flex items-center gap-3 py-2 cursor-pointer">
            <input type="checkbox" defaultChecked={serverSettings.slowAudio === true || serverSettings.slowAudio === 'true'}
              onChange={(e) => saveSettings.mutate({ slowAudio: String(e.target.checked) })} className="w-4 h-4" />
            <span className="text-sm">{t('settings.slowAudio')}</span>
          </label>
        </div>

        <LearningCard me={me} />

        <div className="card p-5">
          <div className="font-bold mb-3 flex items-center gap-2"><Shield size={18} className="text-primary-500" /> {t('settings.privacy')}</div>
          <div className="mb-3">
            <label className="label">{t('settings.socialPrivacy')}</label>
            <select className="input" defaultValue={serverSettings.socialPrivacy ?? 'friends'}
              onChange={(e) => saveSettings.mutate({ socialPrivacy: e.target.value })}>
              <option value="private">{t('settings.private')}</option>
              <option value="friends">{t('settings.friendsOnly')}</option>
              <option value="public">{t('settings.public')}</option>
            </select>
          </div>
          <label className="flex items-center gap-3 py-2 cursor-pointer">
            <input type="checkbox" defaultChecked={serverSettings.publicProfile === true || serverSettings.publicProfile === 'true'}
              onChange={(e) => saveSettings.mutate({ publicProfile: String(e.target.checked) })} className="w-4 h-4" />
            <span className="text-sm">{t('settings.publicProfile')}</span>
          </label>
        </div>
      </div>
    </div>
  );
}

const INTERESTS = [
  'technology', 'programming', 'business', 'finance', 'football', 'sports',
  'gaming', 'cars', 'travel', 'science', 'space', 'animals', 'movies',
  'music', 'history', 'psychology', 'everyday',
];

function LearningCard({ me }: { me: any }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const profile = me?.profile ?? {};
  const [level, setLevel] = useState(me?.level ?? 'A0');
  const [duration, setDuration] = useState(profile.lessonDurationMinutes ?? 10);
  const [interests, setInterests] = useState<string[]>(profile.interests ?? []);

  const saveLevel = useMutation({
    mutationFn: async (lv: string) => api.patch('/users/me/level', { level: lv }),
    onSuccess: () => qc.invalidateQueries(),
  });
  const savePrefs = useMutation({
    mutationFn: async (data: any) => api.patch('/users/me/learning-prefs', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me-full'] }),
  });

  const toggleInterest = (i: string) => {
    const next = interests.includes(i) ? interests.filter((x) => x !== i) : [...interests, i];
    setInterests(next);
    savePrefs.mutate({ interests: next.join(','), lessonDurationMinutes: duration });
  };

  return (
    <div className="card p-5">
      <div className="font-bold mb-3">{t('settings.learning')}</div>

      <div className="mb-4">
        <label className="label">{t('settings.myLevel')}</label>
        <div className="flex flex-wrap gap-2">
          {['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lv) => (
            <button key={lv} onClick={() => { setLevel(lv); saveLevel.mutate(lv); }}
              className={`badge px-3 py-1.5 ${level === lv ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
              {lv}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-1">{t('settings.levelHint')}</p>
      </div>

      <div className="mb-4">
        <label className="label">{t('settings.lessonDuration')}</label>
        <div className="flex flex-wrap gap-2">
          {[5, 10, 15, 20, 30].map((d) => (
            <button key={d} onClick={() => { setDuration(d); savePrefs.mutate({ lessonDurationMinutes: d, interests: interests.join(',') }); }}
              className={`badge px-3 py-1.5 ${duration === d ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
              {d} {t('settings.minutes')}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">{t('settings.interests')}</label>
        <p className="text-xs text-slate-400 mb-2">{t('settings.interestsHint')}</p>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => (
            <button key={i} onClick={() => toggleInterest(i)}
              className={`badge px-3 py-1.5 ${interests.includes(i) ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
              {t(`interests.${i}`)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
