import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { useAuth } from '../store/auth';

export function Login() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const r = await api.post('/auth/login', { email, password });
      setAuth(r.data.accessToken, r.data.user);
      navigate('/dashboard');
    } catch {
      setError(t('errors.generic'));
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
            <label className="block text-sm font-medium mb-1">{t('auth.email')}</label>
            <input className="input" type="email" required placeholder={t('auth.emailPlaceholder')} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('auth.password')}</label>
            <input className="input" type="password" required placeholder={t('auth.passwordPlaceholder')} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? t('common.loading') : t('auth.loginBtn')}
          </button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-4">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-primary-600 font-semibold">{t('auth.register')}</Link>
        </p>
        <p className="text-center text-xs text-slate-400 mt-3">{t('auth.demoHint')}</p>
      </div>
    </div>
  );
}
