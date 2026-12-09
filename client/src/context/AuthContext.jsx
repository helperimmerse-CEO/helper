import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { clearStoredAuth, getStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function getDashboardPathForRole(role) {
  switch (role) {
    case 'super_admin':
    case 'admin':
      return '/admin/dashboard';
    case 'employee':
      return '/employee/dashboard';
    case 'client':
      return '/client/dashboard';
    case 'visitor':
      return '/visitor/dashboard';
    case 'student':
      return '/student/dashboard';
    default:
      return '/';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
      return data;
    } catch {
      clearStoredAuth();
      setUser(null);
      setProfile(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const storeToken = (token, rememberMe = true) => {
    clearStoredAuth();
    if (rememberMe) {
      localStorage.setItem('hi_token', token);
    } else {
      sessionStorage.setItem('hi_token', token);
    }
  };

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    storeToken(data.token, credentials.rememberMe);
    setUser(data.user);
    setProfile(data.profile);
    return data;
  };

  const registerStudent = async (payload) => {
    const { data } = await api.post('/auth/register/student', payload);
    storeToken(data.token, true);
    setUser(data.user);
    setProfile(data.profile);
    return data;
  };

  const registerClient = async (payload) => {
    const { data } = await api.post('/auth/register/client', payload);
    storeToken(data.token, true);
    setUser(data.user);
    setProfile(data.profile);
    return data;
  };

  const registerEmployee = async (payload) => {
    const { data } = await api.post('/auth/register/employee', payload);
    storeToken(data.token, true);
    setUser(data.user);
    setProfile(data.profile);
    return data;
  };

  const registerVisitor = async (payload) => {
    const { data } = await api.post('/auth/register/visitor', payload);
    storeToken(data.token, true);
    setUser(data.user);
    setProfile(data.profile);
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    } finally {
      clearStoredAuth();
      setUser(null);
      setProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        logout,
        refreshMe,
        registerStudent,
        registerClient,
        registerEmployee,
        registerVisitor,
        getDashboardPathForRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
