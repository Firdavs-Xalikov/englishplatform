export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  level: string;
  xp: number;
  coins: number;
  uiLanguage: string;
}
