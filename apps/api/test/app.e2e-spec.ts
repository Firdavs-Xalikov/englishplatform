// Live-server smoke tests. Requires the API running:
//   cd apps/api && npm run start:dev   (or any deployed API_URL)
// Run: npm run test:e2e
const BASE = process.env.API_URL ?? 'http://localhost:3001/api';

let available = false;
let token = '';

beforeAll(async () => {
  try {
    const res = await fetch(`${BASE}/content/courses`);
    available = res.ok;
  } catch {
    available = false;
  }
  if (available) {
    const login = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'demo@ushd.app', password: 'student123' }),
    });
    if (login.ok) token = (await login.json()).accessToken;
  }
});

const itIf = (name: string, fn: () => Promise<void>) =>
  it(name, async () => {
    if (!available) {
      console.warn(`SKIP: API not reachable at ${BASE} — start the API first`);
      return;
    }
    await fn();
  });

describe('USHD API (e2e smoke)', () => {
  itIf('GET /content/courses returns seeded worlds', async () => {
    const res = await fetch(`${BASE}/content/courses`);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
  });

  itIf('GET /content/vocabulary returns translated words', async () => {
    const res = await fetch(`${BASE}/content/vocabulary?limit=5`);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toHaveProperty('word');
    expect(body[0]).toHaveProperty('translation');
  });

  itIf('GET /content/games returns at least 15 published games', async () => {
    const res = await fetch(`${BASE}/content/games`);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.length).toBeGreaterThanOrEqual(15);
  });

  itIf('GET /exams lists the A1 final exam', async () => {
    const res = await fetch(`${BASE}/exams`);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.some((e: any) => e.slug === 'a1-final')).toBe(true);
  });

  itIf('protected route rejects missing token', async () => {
    const res = await fetch(`${BASE}/users/me`);
    expect(res.status).toBe(401);
  });

  itIf('login with bad credentials returns 401', async () => {
    const res = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'nobody@ushd.app',
        password: 'wrongpass1',
      }),
    });
    expect(res.status).toBe(401);
  });

  itIf('demo login returns a JWT', async () => {
    expect(token).toBeTruthy();
  });

  itIf('authenticated user can read dashboard', async () => {
    const res = await fetch(`${BASE}/users/me/dashboard`, {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('stats');
  });

  itIf('admin route rejects non-admin user', async () => {
    const res = await fetch(`${BASE}/admin/users`, {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(403);
  });
});
