import { useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Volume2, Mic } from 'lucide-react';

const TYPES = ['listening', 'speaking', 'reading', 'writing'] as const;

function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export function Practice() {
  const { type } = useParams();
  const { t, i18n } = useTranslation();
  const kind = (TYPES as readonly string[]).includes(type ?? '') ? type! : 'listening';
  const qc = useQueryClient();
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [recording, setRecording] = useState(false);
  const [heard, setHeard] = useState('');
  const recRef = useRef<any>(null);

  const { data: words } = useQuery({
    queryKey: ['practice-vocab', i18n.language],
    queryFn: async () => (await api.get('/content/vocabulary', { params: { limit: 200 } })).data,
  });

  // build questions from vocab
  const questions: any[] = (() => {
    const pool = [...(words ?? [])].sort(() => Math.random() - 0.5).slice(0, 8);
    if (kind === 'reading' || kind === 'writing') {
      const passages = [
        { text: 'My name is Anna. I am 12. I like cats and pizza. My favorite day is Friday.', questions: [
          { prompt: 'What is her name?', options: ['Anna', 'Anna2', 'Ann', 'Anya'], answer: 'Anna' },
          { prompt: 'What does she like?', options: ['cats and pizza', 'dogs', 'pizza only', 'school'], answer: 'cats and pizza' },
          { prompt: 'What is her favorite day?', options: ['Monday', 'Friday', 'Sunday', 'Wednesday'], answer: 'Friday' },
        ]},
        { text: 'Tom is a student. He gets up at 7:00. He goes to school by bus. He has lunch at school.', questions: [
          { prompt: 'Who is Tom?', options: ['a student', 'a teacher', 'a doctor', 'a driver'], answer: 'a student' },
          { prompt: 'How does he go to school?', options: ['by bus', 'by car', 'on foot', 'by bike'], answer: 'by bus' },
          { prompt: 'When does he get up?', options: ['at 7:00', 'at 8:00', 'at 6:00', 'at 9:00'], answer: 'at 7:00' },
        ]},
      ];
      const p = passages[Math.floor(Math.random() * passages.length)];
      return p.questions.map((qq) => ({ ...qq, passage: p.text }));
    }
    return pool.map((w: any) => ({
      word: w.word,
      translation: w.translation,
      prompt: kind === 'listening' ? '' : kind === 'speaking' ? w.word : w.translation,
      options: kind === 'listening' || kind === 'speaking' ? [w.translation, ...pool.filter((x: any) => x.id !== w.id).slice(0, 3).map((x: any) => x.translation)] : undefined,
      answer: w.translation,
    }));
  })();

  const finish = useMutation({
    mutationFn: async () =>
      (await api.post('/progress/practice', { type: kind, score, total: questions.length })).data,
    onSuccess: () => qc.invalidateQueries(),
  });

  const q = questions[qi];
  const endPractice = () => { setDone(true); finish.mutate(); };

  const answer = (ok: boolean, detail?: string) => {
    setFeedback(detail ?? (ok ? t('common.correct') : t('common.wrong')));
    if (ok) setScore((s) => s + 1);
    setTimeout(() => {
      setFeedback(null);
      setTyped('');
      if (qi < questions.length - 1) setQi(qi + 1);
      else endPractice();
    }, 1200);
  };

  const startListening = async () => {
    if (!q) return;
    if (kind === 'listening') { speak(q.word); return; }
    // speaking: use SpeechRecognition if available
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { speak(q.prompt); return; }
    if (recording) { recRef.current?.stop(); setRecording(false); return; }
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      setHeard(text);
      answer(text.trim().toLowerCase() === q.prompt.trim().toLowerCase(), t('practice.youSaid') + ': ' + text);
    };
    rec.onend = () => setRecording(false);
    recRef.current = rec;
    setRecording(true);
    rec.start();
    speak(q.prompt); // also play model audio
  };

  const labels: Record<string, { title: string; icon: any }> = {
    listening: { title: t('practice.listening'), icon: Volume2 },
    speaking: { title: t('practice.speaking'), icon: Mic },
    reading: { title: t('practice.reading'), icon: Volume2 },
    writing: { title: t('practice.writing'), icon: Volume2 },
  };
  const Icon = labels[kind].icon;

  if (!words) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  if (done) {
    return (
      <div className="max-w-lg mx-auto card p-8 text-center animate-pop">
        <h1 className="text-2xl font-extrabold mb-2">{labels[kind].title}</h1>
        <div className="text-5xl font-black text-primary-600 my-4">{score}/{questions.length}</div>
        <p className="text-slate-500">{t('lesson.lessonComplete')}</p>
        <Link to="/dashboard" className="btn-primary inline-block mt-6">{t('common.continue')}</Link>
      </div>
    );
  }

  if (!q) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-extrabold flex items-center gap-2"><Icon size={24} className="text-primary-500" /> {labels[kind].title}</h1>
        <span className="text-sm text-slate-500">{qi + 1}/{questions.length}</span>
      </div>
      <div className="progress-track mb-6"><div className="progress-fill" style={{ width: `${(qi / questions.length) * 100}%` }} /></div>

      <div className="card p-6 text-center">
        {q.passage && (
          <div className="card !bg-slate-50 dark:!bg-slate-700/50 p-4 mb-6 text-left text-lg leading-relaxed">{q.passage}</div>
        )}

        {(kind === 'listening' || kind === 'speaking') && (
          <button onClick={startListening}
            className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 transition ${recording ? 'bg-rose-500 text-white animate-pulse' : 'bg-primary-600 text-white hover:bg-primary-700'}`}>
            {kind === 'listening' ? <Volume2 size={30} /> : <Mic size={30} />}
          </button>
        )}
        {kind === 'speaking' && heard && <p className="text-sm text-slate-500 mb-2">"{heard}"</p>}

        <div className="text-xl font-bold mb-4">
          {kind === 'writing' ? q.prompt : kind === 'reading' ? q.prompt : q.translation}
        </div>
        {kind === 'listening' && <p className="text-sm text-slate-400 mb-4">{t('practice.listenHint')}</p>}

        {kind === 'writing' ? (
          <div>
            <textarea className="input min-h-[6rem] mb-3" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t('practice.typeHere')} />
            <button className="btn-primary" onClick={() => answer(typed.trim().toLowerCase() === q.answer?.toLowerCase())}>{t('common.check')}</button>
          </div>
        ) : q.options ? (
          <div className="grid gap-2">
            {q.options.map((o: string, i: number) => (
              <button key={i} onClick={() => answer(o === q.answer)} className="rounded-xl border-2 border-slate-200 dark:border-slate-600 px-4 py-3 font-medium hover:border-primary-400">{o}</button>
            ))}
          </div>
        ) : (
          <button className="btn-primary" onClick={() => answer(true)}>{t('common.check')}</button>
        )}

        {feedback && (
          <div className={`mt-4 font-semibold ${feedback.includes('incorrect') || feedback.includes(t('common.wrong')) ? 'text-rose-500' : 'text-emerald-500'}`}>
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
}
