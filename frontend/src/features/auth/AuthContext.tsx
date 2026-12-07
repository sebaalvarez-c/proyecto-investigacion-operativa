import { createContext, useContext, useState, type ReactNode } from 'react';

interface AuthCtx {
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthCtx | null>(null);

const STORAGE_KEY = 'emergia_auth';

function isStoredSession(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(isStoredSession);

  function login(email: string, password: string): boolean {
    if (email === 'admin@gmail.com' && password === 'admin') {
      try { localStorage.setItem(STORAGE_KEY, 'true'); } catch { /* ignore */ }
      setIsAuthenticated(true);
      return true;
    }
    return false;
  }

  function logout() {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    setIsAuthenticated(false);
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
