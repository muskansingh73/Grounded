import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);

// Who is signed in. The server keeps the sign-in in a secure cookie that
// JavaScript cannot read, so on every page load we simply ask "who am I?".
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .get('/api/auth/me')
      .then((data) => alive && setUser(data.user))
      .catch(() => {}) // server off: treat as signed out
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  async function login(email, password) {
    const data = await api.post('/api/auth/login', { email, password });
    setUser(data.user);
    return data.user;
  }

  async function register(name, email, password) {
    const data = await api.post('/api/auth/register', { name, email, password });
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      await api.post('/api/auth/logout');
    } finally {
      setUser(null);
    }
  }

  const value = { user, loading, isAdmin: user?.role === 'admin', login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider');
  return ctx;
}