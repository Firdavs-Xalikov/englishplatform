import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Send, MessageSquare, CheckCircle2 } from 'lucide-react';

export function Conversations() {
  const { t, i18n } = useTranslation();
  const [scenario, setScenario] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);

  const { data: scenarios } = useQuery({
    queryKey: ['scenarios', i18n.language],
    queryFn: async () => (await api.get('/ai/scenarios')).data,
  });

  const start = async (slug: string) => {
    setScenario(slug);
    setMessages([]);
    setFinished(false);
    setLoading(true);
    try {
      const r = await api.post(`/ai/scenarios/${slug}/message`, { message: '__start__' });
      if (r.data.reply) {
        setMessages([{ role: 'assistant', content: r.data.reply }]);
      }
    } finally {
      setLoading(false);
    }
  };

  const send = async () => {
    const msg = input.trim();
    if (!msg || !scenario || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: msg }]);
    setLoading(true);
    try {
      const r = await api.post(`/ai/scenarios/${scenario}/message`, { message: msg });
      setMessages((m) => [...m, { role: 'assistant', content: r.data.reply }]);
      setFinished(!!r.data.finished);
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: t('errors.generic') }]);
    } finally {
      setLoading(false);
    }
  };

  if (!scenario) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold mb-1">{t('conversations.title')}</h1>
        <p className="text-slate-500 mb-8">{t('conversations.subtitle')}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(scenarios ?? []).map((s: any) => (
            <button key={s.slug} onClick={() => start(s.slug)} className="card p-5 text-left hover:border-primary-400 hover:shadow-md transition">
              <MessageSquare size={24} className="text-primary-500 mb-2" />
              <div className="font-bold">{s.title}</div>
              <div className="text-sm text-primary-600 mt-2 font-medium">{t('conversations.start')} →</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const current = scenarios?.find((s: any) => s.slug === scenario);

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-12rem)]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-extrabold">{current?.title ?? scenario}</h1>
          <p className="text-sm text-slate-500">{t('conversations.hint')}</p>
        </div>
        <button className="btn-ghost !py-1.5" onClick={() => setScenario(null)}>{t('common.back')}</button>
      </div>

      {finished && (
        <div className="card p-4 mb-3 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-medium">
          <CheckCircle2 size={18} /> {t('lesson.lessonComplete')}
        </div>
      )}

      <div className="card flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${m.role === 'user' ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && <div className="text-sm text-slate-400 animate-pulse">{t('common.loading')}</div>}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 mt-3">
        <input className="input flex-1" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('tutor.placeholder')} disabled={finished} />
        <button className="btn-primary" disabled={loading || !input.trim() || finished}><Send size={18} /></button>
      </form>
    </div>
  );
}
