import { create } from 'zustand';

interface AuthState {
  token: string | null;
  user: any | null;
  setAuth: (token: string, user: any) => void;
  setUser: (user: any) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  token: localStorage.getItem('ushd_token'),
  user: null,
  setAuth: (token, user) => {
    localStorage.setItem('ushd_token', token);
    set({ token, user });
  },
  setUser: (user) => set({ user }),
  logout: () => {
    localStorage.removeItem('ushd_token');
    set({ token: null, user: null });
  },
}));
