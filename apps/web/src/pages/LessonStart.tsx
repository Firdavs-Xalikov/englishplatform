import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import { getGuest, getGuestLevel } from '../lib/guest';
import { useAuth } from '../store/auth';

const WORLD_ORDERS: Record<string, number[]> = {
  A0: [1],
  A1: [2, 3, 4, 5, 6],
};

/** Resolves the learner's most appropriate next lesson and opens it. */
export function LessonStart() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const level = getGuestLevel() ?? 'A0';

  const { data: courses } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => (await api.get('/content/courses')).data,
    retry: false,
  });

  useEffect(() => {
    if (!courses) return;
    if (token) {
      navigate('/dashboard', { replace: true });
      return;
    }
    const done = new Set(getGuest().lessons.map((l) => l.lessonId));
    const orders = WORLD_ORDERS[level] ?? [1, 2, 3, 4, 5, 6];
    for (const c of courses as any[]) {
      for (const w of c.worlds ?? []) {
        if (!orders.includes(w.order)) continue;
        for (const l of w.lessons ?? []) {
          if (!done.has(l.id)) {
            navigate(`/lesson/${l.id}`, { replace: true });
            return;
          }
        }
      }
    }
    navigate('/level-select', { replace: true });
  }, [courses, navigate, token, level]);

  return <div className="text-center py-20 text-slate-400">…</div>;
}
