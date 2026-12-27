import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Play, Map, Bot, Sparkles, BookOpen, Gamepad2, Trophy, Globe } from 'lucide-react';
import { setLanguage } from '../i18n';
import { useAuth } from '../store/auth';

export function Landing() {
  const { t, i18n } = useTranslation();
  const { token } = useAuth();

  const faqs = [1, 2, 3, 4].map((i) => ({ q: t(`landing.faq${i}Q`), a: t(`landing.faq${i}A`) }));

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 via-white to-emerald-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
      {/* Nav */}
      <header className="max-w-6xl mx-auto flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2 font-bold text-xl text-primary-700 dark:text-primary-300">
          <Globe size={26} /> USHD
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input !w-auto !py-1.5 text-sm"
            value={i18n.language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label={t('common.language')}
          >
            <option value="en">EN</option>
            <option value="ru">RU</option>
            <option value="uz">UZ</option>
          </select>
          {token ? (
            <Link to="/dashboard" className="btn-primary !py-2">{t('dashboard.welcome')}</Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">{t('auth.login')}</Link>
              <Link to="/register" className="btn-primary !py-2">{t('auth.register')}</Link>
            </>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-12 pb-16 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="badge bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300 mb-4">
            <Sparkles size={14} /> {t('landing.slogan')}
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
            {t('landing.heroTitle')}
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-8">
            {t('landing.heroSubtitle')}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to={token ? '/dashboard' : '/level-select'} className="btn-primary text-lg !px-8 !py-3">
              <Play size={20} /> {t('landing.ctaStart')}
            </Link>
            <Link to="/world" className="btn-secondary text-lg !px-8 !py-3">
              <Map size={20} /> {t('landing.ctaExplore')}
            </Link>
          </div>
        </motion.div>

        {/* Product preview mock */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-14 max-w-3xl mx-auto"
        >
          <div className="card p-6 text-left shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center text-white font-bold">A</div>
              <div>
                <div className="font-bold">Alphabet Adventure</div>
                <div className="text-sm text-slate-500">Lesson 1 • Beginner Island</div>
              </div>
              <div className="ml-auto flex gap-1">
                {[1, 2, 3].map((i) => <div key={i} className={`w-3 h-3 rounded-full ${i <= 2 ? 'bg-success-500' : 'bg-slate-300'}`} />)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-700 p-4 mb-3">
              <div className="text-lg font-semibold mb-1">She ___ a teacher.</div>
              <div className="flex gap-2">
                {['am', 'is', 'are'].map((w) => (
                  <span key={w} className={`px-4 py-2 rounded-lg font-semibold ${w === 'is' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-600 border'}`}>{w}</span>
                ))}
              </div>
            </div>
            <div className="progress-track"><div className="progress-fill" style={{ width: '66%' }} /></div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-10 text-slate-900 dark:text-white">{t('landing.featuresTitle')}</h2>
        <div className="grid md:grid-cols-4 gap-4">
          {[
            { icon: BookOpen, t: 'feature1' },
            { icon: Map, t: 'feature2' },
            { icon: Bot, t: 'feature3' },
            { icon: Sparkles, t: 'feature4' },
          ].map(({ icon: Icon, t: k }) => (
            <div key={k} className="card p-5 text-center">
              <div className="w-12 h-12 mx-auto rounded-xl bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 flex items-center justify-center mb-3">
                <Icon size={22} />
              </div>
              <div className="font-bold mb-1">{t(`landing.${k}Title`)}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">{t(`landing.${k}Desc`)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Methodology */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-8 text-slate-900 dark:text-white">{t('landing.methodTitle')}</h2>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-300 flex items-center justify-center font-bold shrink-0">
                {i}
              </div>
              <p className="text-slate-700 dark:text-slate-300 pt-2">{t(`landing.method${i}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Games strip */}
      <section className="max-w-6xl mx-auto px-4 py-8">
        <div className="card p-6 flex flex-wrap items-center justify-center gap-6 text-center">
          <Gamepad2 size={40} className="text-primary-500" />
          <div>
            <div className="font-bold text-lg">15+ {t('nav.games').toLowerCase()}</div>
            <div className="text-slate-500 text-sm">Word Match • Memory Cards • Sentence Builder • Grammar Detective • Vocabulary Battle • Story Adventure</div>
          </div>
          <Trophy size={40} className="text-amber-500" />
          <div>
            <div className="font-bold text-lg">50+ {t('common.achievements').toLowerCase()}</div>
            <div className="text-slate-500 text-sm">Streaks • XP • Coins • Virtual shop • Character</div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-8 text-slate-900 dark:text-white">{t('landing.faqTitle')}</h2>
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <details key={i} className="card p-4 group">
              <summary className="font-semibold cursor-pointer list-none flex justify-between items-center">
                {f.q}
                <span className="text-primary-500 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="card p-10 bg-primary-600 !border-primary-600 text-white">
          <h2 className="text-3xl font-bold mb-3">{t('landing.heroTitle')}</h2>
          <p className="mb-6 opacity-90">{t('landing.slogan')}</p>
          <Link to={token ? '/dashboard' : '/level-select'} className="inline-flex items-center gap-2 rounded-xl bg-white text-primary-700 font-bold px-8 py-3 hover:bg-primary-50 transition">
            {t('landing.ctaStart')}
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-700 py-8 text-center text-sm text-slate-500">
        <p>© 2026 {t('landing.footerRights')}</p>
        <p className="mt-1">Learn. Play. Explore. Grow.</p>
      </footer>
    </div>
  );
}
