import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { useAuth } from '../store/auth';
import { getGuest, guestSnapshot, clearGuest } from '../lib/guest';

export function Register() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) { setError(t('errors.passwordShort')); return; }
    setLoading(true);
    try {
      const r = await api.post('/auth/register', { name, email, password });
      setAuth(r.data.accessToken, r.data.user);
      // transfer guest progress (lessons, XP, mistakes) into the new account
      const guest = getGuest();
      if (!guest.synced && (guest.lessons.length > 0 || guest.xp > 0 || guest.mistakes.length > 0)) {
        try {
          await api.post('/progress/sync-guest', guestSnapshot());
          clearGuest();
        } catch { /* sync is best-effort; progress stays in localStorage */ }
      }
      navigate('/onboarding');
    } catch (err: any) {
      setError(err.response?.data?.message ?? t('errors.generic'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-emerald-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="card w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="text-3xl font-extrabold text-primary-700 dark:text-primary-300">USHD</div>
          <p className="text-slate-500 mt-1">{t('landing.slogan')}</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('auth.name')}</label>
            <input className="input" required placeholder={t('auth.namePlaceholder')} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('auth.email')}</label>
            <input className="input" type="email" required placeholder={t('auth.emailPlaceholder')} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('auth.password')}</label>
            <input className="input" type="password" required minLength={8} placeholder={t('auth.passwordPlaceholder')} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? t('common.loading') : t('auth.registerBtn')}
          </button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-4">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="text-primary-600 font-semibold">{t('auth.login')}</Link>
        </p>
      </div>
    </div>
  );
}
