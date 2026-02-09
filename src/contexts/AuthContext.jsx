import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, setAxiosAuthHeader } from '../../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('auth_user');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('auth_token') || null);

 
  const login = async (emailOrUsername, password) => {
    if (!emailOrUsername || !password) return false;
    const username = emailOrUsername.includes('@') ? emailOrUsername.split('@')[0] : emailOrUsername;

    try {
      const res = await loginUser({ username, password });
      if (res && res.token && res.user) {
          setToken(res.token);
          setUser(res.user);
          localStorage.setItem('auth_token', res.token);
          localStorage.setItem('auth_user', JSON.stringify(res.user));
          try { setAxiosAuthHeader(); } catch (e) { /* ignore */ }
          return res.user; 
        }
        return null;
    } catch (err) {
      console.error('Login failed', err);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    try { setAxiosAuthHeader(); } catch (e) { /* ignore */ }
  };

  useEffect(() => {
  }, []);

  const checkRole = (u, roleName) => {
    if (!u) return false;
    const r = u.role ?? u.Role ?? u.roles ?? u.role_name ?? u.roleName;
    if (!r) return false;
    if (Array.isArray(r)) return r.map(x => String(x).toLowerCase()).includes(roleName.toLowerCase());
    return String(r).toLowerCase() === roleName.toLowerCase();
  };

  const value = {
    user,
    token,
    isAuthenticated: !!user,
    isAdmin: () => checkRole(user, 'admin') || (typeof window !== 'undefined' && (() => {
      try {
        const raw = localStorage.getItem('auth_user');
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        return checkRole(parsed, 'admin');
      } catch (e) { return false; }
    })()),
    isOperator: () => checkRole(user, 'operator') || (typeof window !== 'undefined' && (() => {
      try {
        const raw = localStorage.getItem('auth_user');
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        return checkRole(parsed, 'operator');
      } catch (e) { return false; }
    })()),
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    console.warn('useAuth called outside AuthProvider - returning fallback auth object');
    return {
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: () => false,
      isOperator: () => false,
      login: async () => null,
      logout: () => {}
    };
  }

  return context;
};