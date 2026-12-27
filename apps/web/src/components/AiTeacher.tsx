import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Bot, X, Send, Lightbulb, HelpCircle, BookOpen, Languages, RotateCcw, PencilLine } from 'lucide-react';

const QUICK_ACTIONS = [
  { key: 'explain', icon: BookOpen },
  { key: 'hint', icon: Lightbulb },
  { key: 'simpler', icon: HelpCircle },
  { key: 'example', icon: PencilLine },
  { key: 'translate', icon: Languages },
  { key: 'why_wrong', icon: RotateCcw },
  { key: 'more_practice', icon: PencilLine },
] as const;

interface Msg { role: 'user' | 'assistant'; content: string }

/** Floating "Ask USHD AI" teacher — embedded in lessons with full context. */
export function AiTeacher({ lessonId, exerciseId, grammarSlug, level, currentAnswer, openSignal }: {
  lessonId?: string;
  exerciseId?: string;
  grammarSlug?: string;
  level?: string;
  currentAnswer?: string;
  openSignal?: number;
}) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [convId, setConvId] = useState<string | undefined>();

  useEffect(() => {
    if (openSignal) setOpen(true);
  }, [openSignal]);

  const send = async (text: string, action?: string) => {
    if (!text.trim() || busy) return;
    const userMsg = text;
    setMsgs((m) => [...m, { role: 'user', content: userMsg }]);
    setInput('');
    setBusy(true);
    try {
      const { data } = await api.post('/ai/tutor', {
        message: userMsg,
        conversationId: convId,
        lang: i18n.language,
        lessonId,
        exerciseId,
        grammarSlug,
        level,
        currentAnswer,
        action,
      });
      setConvId(data.conversationId);
      setMsgs((m) => [...m, { role: 'assistant', content: data.reply }]);
    } catch {
      setMsgs((m) => [...m, { role: 'assistant', content: t('aiTeacher.error') }]);
    } finally {
      setBusy(false);
    }
  };

  const quick = (key: string) => {
    const msgsMap: Record<string, string> = {
      explain: t('aiTeacher.q.explain'),
      hint: t('aiTeacher.q.hint'),
      simpler: t('aiTeacher.q.simpler'),
      example: t('aiTeacher.q.example'),
      translate: t('aiTeacher.q.translate'),
      why_wrong: t('aiTeacher.q.whyWrong'),
      more_practice: t('aiTeacher.q.morePractice'),
    };
    void send(msgsMap[key] ?? key, key);
  };

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-primary-600 text-white shadow-lg flex items-center justify-center hover:bg-primary-700 transition"
        aria-label={t('aiTeacher.title')}
      >
        {open ? <X size={24} /> : <Bot size={26} />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-40 w-[min(22rem,calc(100vw-2.5rem))] card shadow-2xl flex flex-col max-h-[70vh]">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 font-bold flex items-center gap-2">
            <Bot size={18} className="text-primary-500" /> {t('aiTeacher.title')}
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-[8rem]">
            {msgs.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">{t('aiTeacher.intro')}</p>
            )}
            {msgs.map((m, i) => (
              <div
                key={i}
                className={`text-sm rounded-xl px-3 py-2 whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-900 dark:text-primary-100 ml-8'
                    : 'bg-slate-100 dark:bg-slate-800 mr-8'
                }`}
              >
                {m.content}
              </div>
            ))}
            {busy && <div className="text-sm text-slate-400">{t('common.loading')}</div>}
          </div>
          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {QUICK_ACTIONS.map(({ key, icon: Icon }) => (
              <button
                key={key}
                onClick={() => quick(key)}
                disabled={busy}
                className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-primary-100 dark:hover:bg-primary-900/40 flex items-center gap-1"
              >
                <Icon size={12} /> {t(`aiTeacher.actions.${key}`)}
              </button>
            ))}
          </div>
          <form
            className="p-3 pt-1 flex gap-2"
            onSubmit={(e) => { e.preventDefault(); void send(input); }}
          >
            <input
              className="input flex-1 text-sm"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('aiTeacher.placeholder')}
            />
            <button type="submit" className="btn-primary px-3" disabled={busy || !input.trim()}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
