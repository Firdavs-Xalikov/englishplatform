import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { useAuth } from '../store/auth';
import { isGuest, getGuest, recordGuestLesson, recordGuestMistake, recordGuestMastery } from '../lib/guest';
import { AiTeacher } from '../components/AiTeacher';
import { Volume2, Check, ArrowRight, PartyPopper, X, UserPlus } from 'lucide-react';

function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function pickByLang(map: any, lang: string) {
  if (!map) return undefined;
  return map[lang] ?? map.en ?? Object.values(map)[0];
}
function promptText(prompt: any, lang: string): string {
  if (typeof prompt === 'string') return prompt;
  if (!prompt) return '';
  if (prompt.speak) return prompt.speak;
  if (prompt.textByLang) return prompt.textByLang[lang] ?? prompt.textByLang.en ?? '';
  if (prompt.text) return typeof prompt.text === 'object' ? (prompt.text[lang] ?? prompt.text.en ?? '') : prompt.text;
  if (prompt.word) return prompt.word;
  return prompt[lang] ?? prompt.en ?? '';
}
function speakTextOf(exercise: any): string | null {
  const pr = exercise.prompt;
  if (typeof pr === 'object' && pr) return pr.speak ?? pr.word ?? null;
  return null;
}

interface CheckResult { correct: boolean; correctAnswer: any; explanation: any }

export function LessonPlayer() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { token, user } = useAuth();
  const guest = isGuest() && !token;
  const lang = i18n.language;
  const duration = guest ? getGuest().durationMinutes : undefined;

  const { data: lesson, isLoading } = useQuery({
    queryKey: ['lesson', id, lang, duration],
    queryFn: async () =>
      (await api.get(`/content/lessons/${id}`, { params: { lang, duration } })).data,
  });

  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [checks, setChecks] = useState<Record<string, CheckResult>>({});
  const [finished, setFinished] = useState<any>(null);

  const exercises = lesson?.exercises ?? [];
  const current = exercises[idx];
  const currentCheck = current ? checks[current.id] : undefined;

  const checkMutation = useMutation({
    mutationFn: async (exId: string) =>
      (await api.post(guest ? '/progress/guest-check' : '/progress/check', {
        exerciseId: exId,
        answer: answers[exId],
      })).data as CheckResult,
    onSuccess: (data, exId) => setChecks((c) => ({ ...c, [exId]: data })),
  });

  const submit = useMutation({
    mutationFn: async () => {
      const payload = {
        answers: exercises.map((e: any) => ({ exerciseId: e.id, answer: answers[e.id] })),
      };
      if (guest) {
        // grade server-side without an account, then keep results locally
        const data = (await api.post('/progress/guest-attempt', { lessonId: id, ...payload })).data;
        // derive per-exercise correctness client-side from returned results
        const byId = new Map<string, any>((data.results ?? []).map((r: any) => [r.exerciseId, r]));
        const wrong = exercises.filter((e: any) => byId.get(e.id) && !byId.get(e.id).correct);
        for (const e of wrong) {
          recordGuestMistake({
            question: typeof e.prompt === 'object' ? JSON.stringify(e.prompt) : String(e.prompt ?? ''),
            userAnswer: answers[e.id] != null ? String(answers[e.id]) : undefined,
            correctAnswer: byId.get(e.id)?.correctAnswer != null ? String(byId.get(e.id).correctAnswer) : undefined,
            explanation: e.payload?.explanation,
            relatedLessonId: id,
          });
        }
        const xp = Math.round((lesson?.xpReward ?? 20) * (data.score / 100));
        const coins = Math.round((lesson?.coinReward ?? 5) * (data.score / 100)) + Math.floor(data.correctCount / 2);
        recordGuestLesson(id!, data.score, xp, coins);
        // guest mastery evidence: grammar topic + skills get per-exercise counts,
        // vocab categories get one lesson-level unit (same rules as the server)
        const byIdAll = new Map<string, any>((data.results ?? []).map((r: any) => [r.exerciseId, r]));
        if (lesson?.grammar?.slug) {
          let c = 0, n = 0;
          for (const e of exercises) { const r = byIdAll.get(e.id); if (r) { n++; if (r.correct) c++; } }
          if (n) recordGuestMastery(`grammar:${lesson.grammar.slug}`, 'GRAMMAR', c / n >= 0.6);
        }
        for (const cat of new Set((lesson?.vocabulary ?? []).map((v: any) => v.category))) {
          recordGuestMastery(`vocab:${String(cat).toLowerCase()}`, 'VOCAB', data.score >= 60);
        }
        return { ...data, xpEarned: xp, coinsEarned: coins, guest: true };
      }
      return (await api.post(`/progress/lessons/${id}/attempt`, payload)).data;
    },
    onSuccess: (data) => { setFinished(data); qc.invalidateQueries(); },
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;
  if (!lesson) return <div className="text-center py-20">Lesson not found</div>;

  if (finished) {
    return (
      <div className="max-w-lg mx-auto card p-8 text-center animate-pop">
        <PartyPopper size={48} className="mx-auto text-amber-500 mb-4" />
        <h1 className="text-2xl font-extrabold mb-2">{t('lesson.lessonComplete')}</h1>
        <div className="text-5xl font-black text-primary-600 my-4">{finished.score}%</div>
        <p className="text-slate-500 mb-1">{finished.correctCount}/{finished.total}</p>
        <div className="flex justify-center gap-6 my-4 text-lg font-bold">
          <span className="text-amber-600">+{finished.xpEarned} XP</span>
          <span className="text-yellow-600">+{finished.coinsEarned} {t('common.coins')}</span>
        </div>
        <p className={`font-semibold ${finished.passed ? 'text-emerald-600' : 'text-rose-500'}`}>
          {finished.passed ? t('lesson.passed') : t('lesson.failed')}
        </p>
        {finished.guest && (
          <div className="card-sm bg-primary-50 dark:bg-primary-900/30 mt-4 p-4">
            <p className="text-sm font-semibold text-primary-800 dark:text-primary-200 mb-2">
              {t('guest.saveProgress')}
            </p>
            <Link to="/register" className="btn-primary inline-flex items-center gap-2">
              <UserPlus size={16} /> {t('guest.createAccount')}
            </Link>
          </div>
        )}
        <div className="flex gap-3 justify-center mt-6">
          <button className="btn-secondary" onClick={() => navigate(guest ? '/level-select' : '/world')}>{t('common.back')}</button>
          <button className="btn-primary" onClick={() => navigate(guest ? '/level-select' : '/dashboard')}>{t('common.continue')}</button>
        </div>
      </div>
    );
  }

  const allChecked = exercises.every((e: any) => checks[e.id]);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-4">
        <div className="flex justify-between text-sm text-slate-500 mb-1">
          <span>{lesson.title}</span>
          <span>{t('lesson.exerciseOf', { current: idx + 1, total: exercises.length })}</span>
        </div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${((idx + (currentCheck ? 1 : 0)) / exercises.length) * 100}%` }} /></div>
      </div>

      {lesson.grammar && idx === 0 && (
        <details className="card p-4 mb-4" open>
          <summary className="font-bold cursor-pointer">{t('lesson.grammar')}: {lesson.grammar.title}</summary>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{lesson.grammar.explanation}</p>
          {lesson.grammar.formula && (
            <div className="mt-2 rounded-lg bg-primary-50 dark:bg-primary-900/30 p-3 font-mono text-sm text-primary-800 dark:text-primary-200">
              {lesson.grammar.formula}
            </div>
          )}
        </details>
      )}

      {current && (
        <div className="card p-6">
          <ExerciseView
            exercise={current}
            lang={lang}
            value={answers[current.id]}
            onChange={(v: any) => {
              setAnswers((a) => ({ ...a, [current.id]: v }));
              setChecks((c) => { const n = { ...c }; delete n[current.id]; return n; });
            }}
            check={currentCheck}
          />

          <div className="flex gap-3 mt-6">
            {idx > 0 && <button className="btn-ghost" onClick={() => setIdx(idx - 1)}>{t('common.back')}</button>}
            {!currentCheck ? (
              <button
                className="btn-primary flex-1"
                disabled={answers[current.id] === undefined || answers[current.id] === '' || checkMutation.isPending}
                onClick={() => checkMutation.mutate(current.id)}
              >
                {checkMutation.isPending ? t('common.loading') : t('lesson.checkAnswer')}
              </button>
            ) : (
              <button className="btn-primary flex-1" onClick={() => {
                if (idx < exercises.length - 1) setIdx(idx + 1);
                else if (allChecked) submit.mutate();
                else submit.mutate(); // submit grades everything anyway
              }}>
                {idx < exercises.length - 1 ? t('common.next') : t('common.finish')} <ArrowRight size={16} />
              </button>
            )}
          </div>
          {currentCheck && (
            <div className={`mt-3 flex items-start gap-2 rounded-xl p-3 text-sm font-medium ${currentCheck.correct ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300'}`}>
              {currentCheck.correct ? <Check size={18} className="shrink-0 mt-0.5" /> : <X size={18} className="shrink-0 mt-0.5" />}
              <div>
                {!currentCheck.correct && currentCheck.correctAnswer !== undefined && currentCheck.correctAnswer !== null && (
                  <div>{t('lesson.correctAnswer')}: <b>{formatAnswer(currentCheck.correctAnswer)}</b></div>
                )}
                {currentCheck.explanation && <div className="mt-1 opacity-90">{pickByLang(currentCheck.explanation, lang) ?? currentCheck.explanation}</div>}
              </div>
            </div>
          )}
          {submit.isPending && <div className="text-center text-sm text-slate-500 mt-2">{t('common.loading')}</div>}
        </div>
      )}

      {lesson.vocabulary?.length > 0 && idx === exercises.length - 1 && (
        <div className="card p-4 mt-4">
          <div className="font-bold text-sm mb-2">{t('lesson.vocabulary')}</div>
          <div className="flex flex-wrap gap-2">
            {lesson.vocabulary.map((v: any) => (
              <button key={v.id} onClick={() => speak(v.word)}
                className="badge bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 hover:bg-primary-100">
                <Volume2 size={12} /> {v.word} — {v.translation}
              </button>
            ))}
          </div>
        </div>
      )}

      {!guest && (
        <AiTeacher
          lessonId={id}
          exerciseId={current?.id}
          level={user?.level}
          currentAnswer={current ? String(answers[current.id] ?? '') : undefined}
        />
      )}
    </div>
  );
}

function formatAnswer(a: any): string {
  if (Array.isArray(a)) return a.join(' ');
  if (typeof a === 'object' && a !== null) return Object.values(a).join(' / ');
  return String(a);
}

function ExerciseView({ exercise, lang, value, onChange, check }: any) {
  const { t } = useTranslation();
  const p = exercise.payload ?? {};
  const prompt = promptText(exercise.prompt, lang);
  const speakText = speakTextOf(exercise);
  const checked = !!check;

  const optionsFor = () => {
    if (p.optionsByLang) {
      const arr = pickByLang(p.optionsByLang, lang);
      return Array.isArray(arr) ? arr : [];
    }
    return p.options ?? [];
  };
  const correctVal = p.solutionByLang ? pickByLang(p.solutionByLang, lang) : p.solution;

  const optCls = (optStr: string, optRaw: any) => {
    const selected = value === optRaw || value === optStr;
    let cls = 'border-slate-200 dark:border-slate-600 hover:border-primary-400 bg-white dark:bg-slate-800';
    if (checked) {
      const cv = formatAnswer(correctVal);
      if (selected && check?.correct) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30';
      else if (String(optStr) === String(cv)) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30';
      else if (selected) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-900/30';
    } else if (selected) cls = 'border-primary-500 bg-primary-50 dark:bg-primary-900/30';
    return cls;
  };

  const renderOptions = (opts: any[], onPick: (v: any) => void) => (
    <div className="grid gap-2">
      {opts.map((opt, i) => {
        const optStr = typeof opt === 'object' && opt !== null ? (opt[lang] ?? opt.en ?? JSON.stringify(opt)) : String(opt);
        return (
          <button key={i} onClick={() => onPick(opt)} className={`text-left rounded-xl border-2 px-4 py-3 font-medium transition ${optCls(optStr, opt)}`}>
            {optStr}
          </button>
        );
      })}
    </div>
  );

  switch (exercise.type) {
    case 'MULTIPLE_CHOICE':
    case 'TRANSLATE':
    case 'LISTEN_CHOOSE':
      return (
        <div>
          <div className="flex items-center gap-3 mb-4">
            {speakText && (
              <button onClick={() => speak(speakText)} className="w-11 h-11 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 flex items-center justify-center hover:bg-primary-200 shrink-0" aria-label={t('lesson.tapToListen')}>
                <Volume2 size={20} />
              </button>
            )}
            <div className="text-lg font-semibold">{prompt}</div>
          </div>
          {renderOptions(optionsFor(), (v) => onChange(v))}
        </div>
      );

    case 'FILL_BLANK':
      return (
        <div>
          <div className="text-lg font-semibold mb-4">{prompt}</div>
          {renderOptions(p.options ?? [], (v) => onChange(v))}
        </div>
      );

    case 'ORDER_WORDS': {
      const words = p.words ?? [];
      const chosen: string[] = Array.isArray(value) ? value : [];
      const remaining = words.filter((w: string) => !chosen.includes(w));
      const correctArr = Array.isArray(p.solution) ? p.solution : [];
      return (
        <div>
          <p className="text-sm text-slate-500 mb-3">{t('lesson.arrangeWords')}</p>
          <div className="flex flex-wrap gap-2 min-h-[3rem] rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 p-3 mb-4">
            {chosen.map((w, i) => (
              <button key={i} onClick={() => onChange(chosen.filter((_, j) => j !== i))}
                className="px-3 py-1.5 rounded-lg bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 font-semibold">
                {w}
              </button>
            ))}
            {chosen.length === 0 && <span className="text-slate-400 text-sm self-center">{t('lesson.arrangeWords')}</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            {remaining.map((w: string, i: number) => (
              <button key={i} onClick={() => onChange([...chosen, w])}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 font-semibold hover:bg-slate-200 dark:hover:bg-slate-600">
                {w}
              </button>
            ))}
          </div>
          {checked && correctArr.length > 0 && (
            <div className="mt-3 text-sm">
              <span className="text-slate-500">{t('lesson.correctAnswer')}: </span>
              <span className="font-semibold">{correctArr.join(' ')}</span>
            </div>
          )}
        </div>
      );
    }

    case 'TRUE_FALSE': {
      const correct = p.solution;
      return (
        <div>
          <p className="text-lg font-semibold mb-4">{prompt}</p>
          <div className="grid grid-cols-2 gap-3">
            {[true, false].map((v) => {
              const selected = value === v;
              let cls = 'border-slate-200 dark:border-slate-600 hover:border-primary-400 bg-white dark:bg-slate-800';
              if (checked) {
                if (selected && check?.correct) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30';
                else if (v === correct) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30';
                else if (selected) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-900/30';
              } else if (selected) cls = 'border-primary-500 bg-primary-50 dark:bg-primary-900/30';
              return (
                <button key={String(v)} onClick={() => onChange(v)} className={`rounded-xl border-2 px-4 py-4 font-bold text-lg transition ${cls}`}>
                  {v ? t('common.yes') : t('common.no')}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    case 'FREE_TEXT':
    case 'LISTEN_TYPE':
      return (
        <div>
          {speakText && (
            <button onClick={() => speak(speakText)} className="w-11 h-11 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 flex items-center justify-center mb-3" aria-label={t('lesson.tapToListen')}>
              <Volume2 size={20} />
            </button>
          )}
          <input
            className="input text-lg"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={prompt || 'Type here...'}
            autoFocus
          />
        </div>
      );

    case 'MATCH_PAIRS':
      return <MatchPairsView pairs={p.pairs ?? []} value={value} onChange={onChange} t={t} />;

    default:
      return <div className="text-slate-500">{prompt}</div>;
  }
}

function MatchPairsView({ pairs, value, onChange, t }: any) {
  const [selL, setSelL] = useState<string | null>(null);
  const left = pairs.map((x: any) => x.left ?? x[0]);
  const right = pairs.map((x: any) => x.right ?? x[1]);
  const matches: Record<string, string> = value ?? {};
  return (
    <div>
      <p className="text-sm text-slate-500 mb-3">{t('lesson.matchPairs')}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {left.map((l: string) => (
            <button key={l} onClick={() => setSelL(l)}
              className={`w-full rounded-xl border-2 px-3 py-2.5 font-medium ${selL === l ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30' : matches[l] ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-200 dark:border-slate-600'}`}>
              {l} {matches[l] && <Check size={14} className="inline text-emerald-500" />}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {right.map((r: string) => (
            <button key={r} onClick={() => {
              if (selL) {
                const isCorrect = pairs.some((pr: any) => (pr.left ?? pr[0]) === selL && (pr.right ?? pr[1]) === r);
                if (isCorrect) onChange({ ...matches, [selL]: r });
                setSelL(null);
              }
            }}
              className="w-full rounded-xl border-2 px-3 py-2.5 font-medium border-slate-200 dark:border-slate-600 hover:border-primary-400">
              {r}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
