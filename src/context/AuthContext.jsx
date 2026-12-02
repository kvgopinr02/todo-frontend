import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const STORAGE_KEY = 'dpt_access_code';

export const DEFAULT_CUSTOM_SUB_OPTIONS = [
  'Morning',
  'Afternoon',
  'Evening',
  'Night',
  'Before College',
  'After College',
  'Before Sleep',
  'DSA',
  'Python',
  'Revision',
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  // Apply theme to root element
  useEffect(() => {
    const theme = user?.settings?.theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  }, [user?.settings?.theme]);

  // Restore session from localStorage
  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const savedCode = localStorage.getItem(STORAGE_KEY);
      if (!savedCode) {
        if (active) setInitializing(false);
        return;
      }
      try {
        const res = await api.getUser(savedCode);
        if (active && res?.user) {
          setUser(res.user);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      } finally {
        if (active) setInitializing(false);
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const registerNewUser = useCallback(async () => {
    const res = await api.register();
    return res;
  }, []);

  const loginWithCode = useCallback(async (rawCode) => {
    const normalized = String(rawCode || '').trim().toUpperCase();
    const res = await api.login(normalized);
    if (res?.user) {
      localStorage.setItem(STORAGE_KEY, res.user.code);
      setUser(res.user);
    }
    return res.user;
  }, []);

  const activateAccount = useCallback((createdUser, code) => {
    const finalCode = createdUser?.code || code;
    if (finalCode) {
      localStorage.setItem(STORAGE_KEY, finalCode);
    }
    if (createdUser) {
      setUser(createdUser);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  const refreshUser = useCallback(async () => {
    if (!user?.code) return null;
    const res = await api.getUser(user.code);
    if (res?.user) {
      setUser(res.user);
    }
    return res?.user;
  }, [user?.code]);

  const addTask = useCallback(
    async (taskPayload) => {
      if (!user?.code) return null;
      const res = await api.addTask(user.code, taskPayload);
      setUser((prev) => (prev ? { ...prev, tasks: res.tasks } : prev));
      showToast('Task added', 'success');
      return res.task;
    },
    [user?.code, showToast]
  );

  const updateTask = useCallback(
    async (taskId, taskPayload) => {
      if (!user?.code) return null;
      const res = await api.updateTask(user.code, taskId, taskPayload);
      setUser((prev) => (prev ? { ...prev, tasks: res.tasks } : prev));
      showToast('Task updated', 'success');
      return res.task;
    },
    [user?.code, showToast]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      if (!user?.code) return;
      const res = await api.deleteTask(user.code, taskId);
      setUser((prev) => (prev ? { ...prev, tasks: res.tasks } : prev));
      showToast('Task deleted', 'info');
    },
    [user?.code, showToast]
  );

  const setDailyRecordStatus = useCallback(
    async ({ date, taskId, subOptionId = null, status }) => {
      if (!user?.code) return null;
      const res = await api.saveDailyRecord(user.code, {
        date,
        taskId,
        subOptionId,
        status,
      });
      setUser((prev) => (prev ? { ...prev, dailyRecords: res.dailyRecords } : prev));
      return res.record;
    },
    [user?.code]
  );

  const saveSleep = useCallback(
    async (sleepPayload) => {
      if (!user?.code) return null;
      const res = await api.saveSleepRecord(user.code, sleepPayload);
      setUser((prev) => (prev ? { ...prev, sleepRecords: res.sleepRecords } : prev));
      showToast('Sleep record saved', 'success');
      return res.record;
    },
    [user?.code, showToast]
  );

  const saveMood = useCallback(
    async (moodPayload) => {
      if (!user?.code) return null;
      const res = await api.saveMoodRecord(user.code, moodPayload);
      setUser((prev) => (prev ? { ...prev, moodRecords: res.moodRecords } : prev));
      showToast('Mood record saved', 'success');
      return res.record;
    },
    [user?.code, showToast]
  );

  const updateProfileAndSettings = useCallback(
    async (payload) => {
      if (!user?.code) return null;
      const res = await api.updateUser(user.code, payload);
      if (res?.user) {
        setUser(res.user);
      }
      showToast('Settings saved', 'success');
      return res?.user;
    },
    [user?.code, showToast]
  );

  const customSubOptions =
    Array.isArray(user?.settings?.customSubOptions) && user.settings.customSubOptions.length > 0
      ? user.settings.customSubOptions
      : DEFAULT_CUSTOM_SUB_OPTIONS;

  return (
    <AuthContext.Provider
      value={{
        user,
        code: user?.code || null,
        initializing,
        toast,
        showToast,
        clearToast,
        customSubOptions,
        registerNewUser,
        loginWithCode,
        activateAccount,
        logout,
        refreshUser,
        addTask,
        updateTask,
        deleteTask,
        setDailyRecordStatus,
        saveSleep,
        saveMood,
        updateProfileAndSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
