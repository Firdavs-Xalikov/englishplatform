import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Home, Map, BookOpen, Gamepad2, Bot, Compass, Trophy,
  ShoppingBag, User, Settings, LogOut, Flame, Coins, Star,
  BookMarked, AlertCircle, BarChart3, Award, Users, Globe,
} from 'lucide-react';
import { useAuth } from '../store/auth';
import { setLanguage } from '../i18n';
import api from '../lib/api';

const NAV = [
  { to: '/dashboard', icon: Home, key: 'dashboard' },
  { to: '/world', icon: Map, key: 'world' },
  { to: '/grammar', icon: BookOpen, key: 'grammar' },
  { to: '/vocabulary', icon: BookMarked, key: 'vocabulary' },
  { to: '/games', icon: Gamepad2, key: 'games' },
  { to: '/tutor', icon: Bot, key: 'tutor' },
  { to: '/conversations', icon: Users, key: 'conversations' },
  { to: '/discover', icon: Compass, key: 'discover' },
  { to: '/mistakes', icon: AlertCircle, key: 'mistakes' },
  { to: '/dictionary', icon: BookMarked, key: 'dictionary' },
  { to: '/social', icon: Users, key: 'friends' },
  { to: '/achievements', icon: Trophy, key: 'achievements' },
  { to: '/shop', icon: ShoppingBag, key: 'shop' },
  { to: '/character', icon: User, key: 'character' },
  { to: '/world-decor', icon: Home, key: 'worldDecor' },
  { to: '/exams', icon: Award, key: 'certificates' },
  { to: '/stats', icon: BarChart3, key: 'stats' },
];

export function Layout() {
  const { t, i18n } = useTranslation();
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/users/me').then((r) => setUser(r.data)).catch(() => {});
    // apply theme
    api.get('/users/me/settings').then(() => {}).catch(() => {});
  }, []);

  useEffect(() => {
    const theme = localStorage.getItem('ushd_theme') ?? 'system';
    const dark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    if (localStorage.getItem('ushd_reduced_motion') === 'true') {
      document.documentElement.style.setProperty('--animate-duration', '0.01ms');
    }
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 sticky top-0 h-screen">
        <Link to="/dashboard" className="flex items-center gap-2 px-5 py-4 font-bold text-lg text-primary-700 dark:text-primary-300">
          <GraduationCap /> USHD
        </Link>
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
          {NAV.map(({ to, icon: Icon, key }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`
              }
            >
              <Icon size={18} /> {t(`nav.${key}`)}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-200 dark:border-slate-700 space-y-1">
          <NavLink to="/profile" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
            <User size={18} /> {t('nav.profile')}
          </NavLink>
          <NavLink to="/settings" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
            <Settings size={18} /> {t('nav.settings')}
          </NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20">
              <Star size={18} /> {t('nav.admin')}
            </NavLink>
          )}
          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
            <LogOut size={18} /> {t('common.logout')}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 backdrop-blur px-4 py-3">
          <div className="flex items-center gap-2">
            <Link to="/dashboard" className="md:hidden font-bold text-primary-700 dark:text-primary-300">USHD</Link>
            <UserChip />
          </div>
          <div className="flex items-center gap-2">
            <StatPill icon={<Flame size={16} className="text-orange-500" />} value={user?.streak?.current ?? 0} title={t('common.streak')} />
            <StatPill icon={<Star size={16} className="text-amber-500" />} value={user?.xp ?? 0} title={t('common.xp')} />
            <StatPill icon={<Coins size={16} className="text-yellow-600" />} value={user?.coins ?? 0} title={t('common.coins')} />
            <select
              className="input !w-auto !py-1.5 !px-2 text-sm"
              value={i18n.language}
              onChange={(e) => { setLanguage(e.target.value); }}
              aria-label={t('common.language')}
            >
              <option value="en">EN</option>
              <option value="ru">RU</option>
              <option value="uz">UZ</option>
            </select>
          </div>
        </header>

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex justify-around border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2">
          {[NAV[0], NAV[1], NAV[4], NAV[7], NAV[16]].map(({ to, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `p-2 ${isActive ? 'text-primary-600' : 'text-slate-400'}`}>
              <Icon size={20} />
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6"><Outlet /></main>
      </div>
    </div>
  );
}

function GraduationCap() {
  return <Globe size={22} />;
}

function UserChip() {
  const { user } = useAuth();
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold text-sm">
        {user?.name?.[0]?.toUpperCase() ?? '?'}
      </div>
      <div className="hidden sm:block leading-tight">
        <div className="text-sm font-semibold">{user?.name}</div>
        <div className="text-xs text-slate-500">Lv {user?.level ?? 'A0'}</div>
      </div>
    </div>
  );
}

function StatPill({ icon, value, title }: { icon: ReactNode; value: number | string; title: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-700 px-3 py-1 text-sm font-semibold" title={title}>
      {icon} {value}
    </div>
  );
}
