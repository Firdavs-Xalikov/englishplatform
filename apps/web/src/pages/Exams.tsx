import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Award, Play, CheckCircle2, XCircle } from 'lucide-react';

interface ExamQuestion {
  id: string;
  type: string;
  prompt: any;
  payload: any;
  points: number;
  answers: { id: string; text: string; order: number }[];
}

export function Exams() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const [activeExam, setActiveExam] = useState<any>(null);
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitResult, setSubmitResult] = useState<any>(null);

  const { data: exams } = useQuery({
    queryKey: ['exams', i18n.language],
    queryFn: async () => (await api.get('/exams', { params: { lang: i18n.language } })).data,
  });
  const { data: certs } = useQuery({
    queryKey: ['certificates'],
    queryFn: async () => (await api.get('/exams/me/certificates')).data,
  });

  const startExam = async (examId: string) => {
    const exam = await api.get(`/exams/${examId}`, { params: { lang: i18n.language } });
    setActiveExam(exam.data);
    setQi(0);
    setAnswers({});
    setSubmitResult(null);
  };

  const submit = useMutation({
    mutationFn: async () =>
      (await api.post(`/exams/${activeExam.id}/submit`, {
        answers: Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer })),
      })).data,
    onSuccess: (d) => { setSubmitResult(d); qc.invalidateQueries(); },
  });

  if (!activeExam) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold mb-1">{t('exams.title')}</h1>
        <p className="text-slate-500 mb-8">{t('exams.subtitle')}</p>

        <div className="grid gap-4 mb-10">
          {(exams ?? []).map((e: any) => (
            <div key={e.id} className="card p-5 flex items-center justify-between">
              <div>
                <div className="font-bold text-lg flex items-center gap-2"><Award className="text-amber-500" size={20} /> {e.title}</div>
                <div className="text-sm text-slate-500">{e.level} • {e.questionCount} {t('exams.questions')} • {t('exams.passScore')}</div>
              </div>
              <button className="btn-primary" onClick={() => startExam(e.id)}>
                <Play size={16} /> {t('common.start')}
              </button>
            </div>
          ))}
          {exams && exams.length === 0 && <p className="text-slate-400">{t('common.loading')}</p>}
        </div>

        {(certs ?? []).length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4">{t('common.certificates')}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {(certs ?? []).map((c: any) => (
                <div key={c.id} className="card p-5 border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/10">
                  <div className="font-bold flex items-center gap-2"><Award className="text-amber-500" /> {c.examResult?.exam?.title ?? 'USHD'}</div>
                  <div className="text-sm text-slate-500 mt-1">
                    {t('exams.score')}: {c.examResult?.percent ?? '—'}% • {t('exams.certificateId')}: {c.code}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{t('exams.issued')}: {new Date(c.issuedAt).toLocaleDateString(i18n.language)}</div>
                  <a href={`/api/exams/certificates/${c.code}/verify`} target="_blank" rel="noreferrer" className="btn-secondary mt-3 inline-flex items-center gap-2 !py-1.5 text-sm">
                    {t('exams.verify')}
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const questions: ExamQuestion[] = activeExam.questions ?? [];

  if (submitResult) {
    const res = submitResult.result;
    const cert = submitResult.certificate;
    const passed = res?.passed;
    return (
      <div className="max-w-lg mx-auto">
        <div className="card p-8 text-center animate-pop">
          <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-4 ${passed ? 'bg-emerald-100 dark:bg-emerald-900/40' : 'bg-rose-100 dark:bg-rose-900/40'}`}>
            {passed ? <CheckCircle2 size={40} className="text-emerald-500" /> : <XCircle size={40} className="text-rose-500" />}
          </div>
          <h1 className="text-2xl font-extrabold mb-2">{passed ? t('exams.passed') : t('exams.failed')}</h1>
          <div className="text-4xl font-black text-primary-600 my-4">{res?.percent ?? '—'}%</div>
          {cert && (
            <div className="rounded-xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/20 p-4 mb-4">
              <Award className="mx-auto text-amber-500 mb-2" size={28} />
              <div className="font-bold">{t('exams.certificate')}</div>
              <div className="text-sm text-slate-500">{t('exams.certificateId')}: {cert.code}</div>
            </div>
          )}
          <div className="flex gap-3 justify-center mt-4">
            <button className="btn-secondary" onClick={() => setActiveExam(null)}>{t('common.back')}</button>
            {!passed && <button className="btn-primary" onClick={() => { setQi(0); setAnswers({}); setSubmitResult(null); }}>{t('common.retry')}</button>}
          </div>
        </div>
      </div>
    );
  }

  const q = questions[qi];
  if (!q) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  const promptText = typeof q.prompt === 'string' ? q.prompt : q.prompt?.[i18n.language] ?? q.prompt?.en ?? JSON.stringify(q.prompt);
  const options = q.answers?.length ? q.answers.map((a) => a.text) : (q.payload?.options ?? []);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex justify-between text-sm mb-4">
        <span className="font-bold">{activeExam.title}</span>
        <span className="text-slate-500">{qi + 1}/{questions.length}</span>
      </div>
      <div className="progress-track mb-6"><div className="progress-fill" style={{ width: `${(qi / questions.length) * 100}%` }} /></div>

      <div className="card p-6">
        <div className="text-xs font-bold uppercase text-slate-400 mb-2">{q.type}</div>
        <div className="text-lg font-medium mb-4 whitespace-pre-wrap">{promptText}</div>

        {options.length > 0 ? (
          <div className="grid gap-2">
            {options.map((o: string, i: number) => (
              <button key={i}
                onClick={() => setAnswers({ ...answers, [q.id]: o })}
                className={`text-left rounded-xl border-2 px-4 py-3 font-medium transition ${answers[q.id] === o ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30' : 'border-slate-200 dark:border-slate-600 hover:border-primary-400'}`}>
                {o}
              </button>
            ))}
          </div>
        ) : (
          <textarea className="input min-h-[5rem]" value={answers[q.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} placeholder={t('lesson.typeAnswer')} />
        )}

        <div className="flex justify-between mt-6">
          <button className="btn-secondary" disabled={qi === 0} onClick={() => setQi(qi - 1)}>{t('common.back')}</button>
          {qi < questions.length - 1 ? (
            <button className="btn-primary" onClick={() => setQi(qi + 1)}>{t('common.next')}</button>
          ) : (
            <button className="btn-primary" disabled={submit.isPending} onClick={() => submit.mutate()}>{t('common.submit')}</button>
          )}
        </div>
      </div>
    </div>
  );
}
