import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GraduationCap, LogIn, UserPlus } from 'lucide-react';
import { getGuest, isGuest } from '../lib/guest';

/** Minimal shell for guest learners — no account required. */
export function GuestLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const guest = getGuest();
  const guestMode = isGuest();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-lg">
            <GraduationCap className="text-primary-600" size={26} /> USHD
          </Link>
          <div className="flex items-center gap-2">
            {guestMode && guest.level && (
              <span className="badge bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300">
                {guest.level}
              </span>
            )}
            {guestMode && (
              <>
                <button onClick={() => navigate('/login')} className="btn-ghost text-sm">
                  <LogIn size={16} /> {t('common.login')}
                </button>
                <button onClick={() => navigate('/register')} className="btn-primary text-sm">
                  <UserPlus size={16} /> {t('common.register')}
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
