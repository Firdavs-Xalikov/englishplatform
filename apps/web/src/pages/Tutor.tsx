import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Send, Bot, User, RotateCcw } from 'lucide-react';

export function Tutor() {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const suggestions = [t('tutor.s1'), t('tutor.s2'), t('tutor.s3')];

  const send = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: msg }]);
    setLoading(true);
    try {
      const r = await api.post('/ai/tutor', { message: msg, conversationId, lang: i18n.language });
      setConversationId(r.data.conversationId);
      setMessages((m) => [...m, { role: 'assistant', content: r.data.reply }]);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: t('errors.generic') }]);
    } finally {
      setLoading(false);
    }
  };

  const newChat = () => { setMessages([]); setConversationId(undefined); };

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-12rem)]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-extrabold">{t('tutor.title')}</h1>
          <p className="text-sm text-slate-500">{t('tutor.offline')}</p>
        </div>
        <button className="btn-ghost !py-1.5" onClick={newChat}><RotateCcw size={16} /> {t('tutor.clearChat')}</button>
      </div>

      <div className="card flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <Bot size={40} className="mx-auto text-primary-400 mb-3" />
            <p className="text-slate-500 mb-4">{t('tutor.suggestions')}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <button key={s} onClick={() => send(s)} className="badge bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 hover:bg-primary-100 px-3 py-1.5">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center shrink-0"><Bot size={16} className="text-primary-600" /></div>}
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${m.role === 'user' ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
              {m.content}
            </div>
            {m.role === 'user' && <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center shrink-0"><User size={16} className="text-emerald-600" /></div>}
          </div>
        ))}
        {loading && <div className="text-sm text-slate-400 animate-pulse">{t('common.loading')}</div>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 mt-3">
        <input className="input flex-1" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('tutor.placeholder')} />
        <button className="btn-primary" disabled={loading || !input.trim()}><Send size={18} /></button>
      </form>
    </div>
  );
}
