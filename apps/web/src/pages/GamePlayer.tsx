import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Volume2, RotateCcw, Timer } from 'lucide-react';

function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
const shuffle = <T,>(a: T[]): T[] => [...a].sort(() => Math.random() - 0.5);

interface Q {
  kind: 'mcq' | 'sentence';
  prompt: string;
  speak?: string;
  options?: string[];
  answer?: string;
  words?: string[]; // for sentence builder
  sentenceAnswer?: string[];
}

export function GamePlayer() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const lang = i18n.language;
  const mode = useMemo(() => {
    const m: Record<string, string> = {
      'word-match': 'match', 'memory-cards': 'match',
      'sentence-builder': 'sentence', 'word-puzzle': 'sentence',
      'grammar-detective': 'quiz', 'missing-word': 'quiz', 'vocab-battle': 'quiz',
      'speed-translation': 'speed', 'picture-quiz': 'quiz', 'listening-challenge': 'listen',
      'grammar-boss': 'quiz', 'word-maze': 'quiz', 'pronunciation': 'quiz',
      'conversation-sim': 'quiz', 'story-adventure': 'quiz',
    };
    return m[slug ?? ''] ?? 'quiz';
  }, [slug]);

  const { data: vocab } = useQuery({
    queryKey: ['game-vocab', lang],
    queryFn: async () => (await api.get('/content/vocabulary', { params: { limit: 300 } })).data,
    enabled: !!slug,
  });

  const { data: game } = useQuery({
    queryKey: ['game', slug],
    queryFn: async () => (await api.get(`/games/${slug}`)).data,
  });

  const questions = useMemo<Q[]>(() => buildQuestions(mode, vocab ?? [], lang), [mode, vocab, lang]);

  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [built, setBuilt] = useState<string[]>([]);
  const [result, setResult] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState(mode === 'speed' ? 60 : 0);

  const submitResult = useMutation({
    mutationFn: async () =>
      (await api.post(`/games/${slug}/result`, {
        score,
        questionsAnswered: questions.length,
        detail: JSON.stringify({ correct: correctCount }),
      })).data,
    onSuccess: (d) => { setResult(d); qc.invalidateQueries(); },
  });

  const q = questions[qi];
  const finished = result !== null || qi >= questions.length;

  // speed timer
  useEffect(() => {
    if (mode !== 'speed' || finished) return;
    const iv = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(iv); submitResult.mutate(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [mode, finished]);

  const answer = (ok: boolean) => {
    if (ok) { setScore((s) => s + 10 + Math.min(streak, 5)); setCorrectCount((c) => c + 1); setStreak((s) => s + 1); }
    else setStreak(0);
    if (qi < questions.length - 1) { setQi(qi + 1); resetQuestion(); }
    else submitResult.mutate();
  };

  const resetQuestion = () => { setSelected(null); setBuilt([]); };

  if (!vocab || !game) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;
  if (questions.length === 0) return <div className="text-center py-20 text-slate-400">{t('errors.generic')}</div>;

  if (finished) {
    return (
      <div className="max-w-lg mx-auto card p-8 text-center animate-pop">
        <h1 className="text-2xl font-extrabold mb-2">{t('gamesPage.gameOver')}</h1>
        <div className="text-5xl font-black text-primary-600 my-4">{score}</div>
        <p className="text-slate-500 mb-1">{t('gamesPage.bestScore')}: {score} • {correctCount}/{questions.length}</p>
        {result && (
          <div className="flex justify-center gap-6 my-4 font-bold">
            <span className="text-amber-600">+{result.xpEarned} XP</span>
            <span className="text-yellow-600">+{result.coinsEarned} {t('common.coins')}</span>
          </div>
        )}
        <div className="flex gap-3 justify-center mt-4">
          <button className="btn-secondary" onClick={() => navigate('/games')}>{t('common.back')}</button>
          <button className="btn-primary" onClick={() => { setQi(0); setScore(0); setCorrectCount(0); setStreak(0); setResult(null); setTimeLeft(mode === 'speed' ? 60 : 0); resetQuestion(); }}>
            <RotateCcw size={16} /> {t('gamesPage.playAgain')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-4 text-sm">
        <span className="font-bold">{game.title}</span>
        <div className="flex gap-4">
          {mode === 'speed' && (
            <span className={`flex items-center gap-1 font-bold ${timeLeft < 10 ? 'text-rose-500' : 'text-slate-500'}`}>
              <Timer size={14} /> {timeLeft}s
            </span>
          )}
          <span className="text-slate-500">{t('gamesPage.score')}: <b className="text-primary-600">{score}</b></span>
          <span className="text-slate-500">{qi + 1}/{questions.length}</span>
        </div>
      </div>
      <div className="progress-track mb-6"><div className="progress-fill" style={{ width: `${(qi / questions.length) * 100}%` }} /></div>

      <div className="card p-6">
        {mode === 'match' ? (
          <MatchGame vocab={vocab} onDone={() => submitResult.mutate()} t={t} />
        ) : q?.kind === 'sentence' ? (
          <SentenceBuilder q={q} built={built} setBuilt={setBuilt} onCheck={() => answer(built.join(' ') === q.sentenceAnswer?.join(' '))} t={t} />
        ) : mode === 'listen' ? (
          <ListenQuestion q={q} onAnswer={answer} t={t} />
        ) : (
          <QuizQuestion q={q} selected={selected} setSelected={setSelected} onAnswer={answer} t={t} />
        )}
      </div>
    </div>
  );
}

function buildQuestions(mode: string, vocab: any[], lang: string): Q[] {
  const pool = shuffle(vocab).slice(0, mode === 'match' ? vocab.length : Math.min(10, vocab.length));
  if (mode === 'match') {
    // memory game handled separately; return empty
    return [];
  }
  const qs: Q[] = [];
  for (const w of pool) {
    if (mode === 'sentence') {
      // simple sentence: "I like X" / "This is X"
      const templates = [
        { en: `I like ${w.word}.`, ru: `Мне нравится ${w.translation}.`, words: ['I', 'like', w.word], ans: ['I', 'like', w.word] },
        { en: `This is ${w.word}.`, ru: `Это ${w.translation}.`, words: ['This', 'is', w.word], ans: ['This', 'is', w.word] },
        { en: `The ${w.word} is nice.`, ru: `${w.translation} хороший.`, words: ['The', w.word, 'is', 'nice'], ans: ['The', w.word, 'is', 'nice'] },
      ];
      const tmpl = templates[Math.floor(Math.random() * templates.length)];
      qs.push({ kind: 'sentence', prompt: tmpl.ru !== tmpl.en ? (lang === 'en' ? tmpl.en : lang === 'uz' ? w.translation : tmpl.ru) : tmpl.en, words: shuffle(tmpl.words), sentenceAnswer: tmpl.ans });
    } else {
      const direction = Math.random() < 0.5;
      const others = shuffle(vocab.filter((v) => v.id !== w.id)).slice(0, 3);
      if (direction) {
        // EN -> translation
        const options = shuffle([w.translation, ...others.map((o) => o.translation)]);
        qs.push({ kind: 'mcq', prompt: w.word, speak: w.word, options, answer: w.translation });
      } else {
        // translation -> EN
        const promptText = lang === 'en' ? w.translation : w.translation; // prompt shows translation in UI lang (stored translation is already localized by API)
        const options = shuffle([w.word, ...others.map((o) => o.word)]);
        qs.push({ kind: 'mcq', prompt: promptText, speak: w.word, options, answer: w.word });
      }
    }
  }
  return qs;
}

function QuizQuestion({ q, selected, setSelected, onAnswer, t }: any) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        {q.speak && (
          <button onClick={() => speak(q.speak)} className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center" aria-label={t('lesson.tapToListen')}>
            <Volume2 size={18} />
          </button>
        )}
        <div className="text-xl font-bold">{q.prompt}</div>
      </div>
      <div className="grid gap-2">
        {(q.options ?? []).map((o: string, i: number) => (
          <button key={i} onClick={() => { setSelected(o); onAnswer(o === q.answer); }}
            className={`text-left rounded-xl border-2 px-4 py-3 font-medium transition ${selected === o ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30' : 'border-slate-200 dark:border-slate-600 hover:border-primary-400'}`}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function SentenceBuilder({ q, built, setBuilt, onCheck, t }: any) {
  const remaining = (q.words ?? []).filter((w: string) => !built.includes(w));
  return (
    <div>
      <p className="text-sm text-slate-500 mb-1">{t('gamesPage.buildSentence')}</p>
      <div className="text-lg text-slate-400 mb-4">{q.prompt}</div>
      <div className="flex flex-wrap gap-2 min-h-[3rem] rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 p-3 mb-4">
        {built.map((w: string, i: number) => (
          <button key={i} onClick={() => setBuilt(built.filter((_: string, j: number) => j !== i))}
            className="px-3 py-1.5 rounded-lg bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 font-semibold">{w}</button>
        ))}
        {built.length === 0 && <span className="text-slate-400 text-sm self-center">{t('lesson.arrangeWords')}</span>}
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {remaining.map((w: string, i: number) => (
          <button key={i} onClick={() => setBuilt([...built, w])}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 font-semibold hover:bg-slate-200">{w}</button>
        ))}
      </div>
      <button className="btn-primary w-full" disabled={built.length === 0} onClick={onCheck}>{t('lesson.checkAnswer')}</button>
    </div>
  );
}

function ListenQuestion({ q, onAnswer, t }: any) {
  return (
    <div className="text-center">
      <button onClick={() => q.speak && speak(q.speak)} className="w-16 h-16 rounded-full bg-primary-600 text-white flex items-center justify-center mx-auto mb-4 hover:bg-primary-700">
        <Volume2 size={28} />
      </button>
      <p className="text-sm text-slate-500 mb-4">{t('lesson.listenAndChoose')}</p>
      <div className="grid gap-2">
        {(q.options ?? []).map((o: string, i: number) => (
          <button key={i} onClick={() => onAnswer(o === q.answer)}
            className="rounded-xl border-2 border-slate-200 dark:border-slate-600 px-4 py-3 font-medium hover:border-primary-400">{o}</button>
        ))}
      </div>
    </div>
  );
}

function MatchGame({ vocab, onDone, t }: any) {
  // memory pairs: word <-> translation, 8 pairs face-down
  const pairs = useMemo(() => shuffle(vocab.slice(0, 8)), [vocab]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [lock, setLock] = useState(false);

  const cards = useMemo(() => {
    const c: { id: string; text: string; pair: string }[] = [];
    pairs.forEach((w: any) => {
      c.push({ id: `${w.id}-en`, text: w.word, pair: w.id });
      c.push({ id: `${w.id}-tr`, text: w.translation, pair: w.id });
    });
    return shuffle(c);
  }, [pairs]);

  const click = (card: any) => {
    if (lock || flipped.includes(card.id) || matched.includes(card.pair)) return;
    const next = [...flipped, card.id];
    setFlipped(next);
    if (next.length === 2) {
      setLock(true);
      const [a, b] = next.map((id) => cards.find((c) => c.id === id)!);
      if (a.pair === b.pair) {
        setTimeout(() => {
          setMatched((m) => [...m, a.pair]);
          setFlipped([]);
          setLock(false);
          if (matched.length + 1 >= pairs.length) onDone();
        }, 400);
      } else {
        setTimeout(() => { setFlipped([]); setLock(false); }, 800);
      }
    }
  };

  return (
    <div>
      <p className="text-sm text-slate-500 mb-3 text-center">{t('gamesPage.matchThePairs')} — {matched.length}/{pairs.length}</p>
      <div className="grid grid-cols-4 gap-2">
        {cards.map((c: any) => {
          const isFlipped = flipped.includes(c.id) || matched.includes(c.pair);
          return (
            <button key={c.id} onClick={() => click(c)}
              className={`aspect-square rounded-xl border-2 flex items-center justify-center text-sm font-semibold transition ${
                isFlipped ? 'bg-primary-100 dark:bg-primary-900/50 border-primary-400 text-primary-800 dark:text-primary-200' : 'bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600'
              }`}>
              {isFlipped ? c.text : '?'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
