import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api, onUnauthorized, setAuthToken } from '../api/client';
import { isTokenExpired } from './token';

// The JWT lives ONLY in expo-secure-store (never AsyncStorage).
const TOKEN_KEY = 'shrimpy_session_token';
// A small copy of the signed-in user, so reopening the app needs no network call.
const USER_KEY = 'shrimpy_session_user';

const AuthContext = createContext(null);

async function readToken() {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (_) {
    return null;
  }
}
async function saveToken(token) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}
async function removeToken() {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
  } catch (_) {
    /* nothing stored */
  }
}
async function readUser() {
  try {
    const raw = await SecureStore.getItemAsync(USER_KEY);
    const u = raw ? JSON.parse(raw) : null;
    return u && typeof u.id === 'string' && typeof u.username === 'string' ? u : null;
  } catch (_) {
    return null;
  }
}
async function saveUser(u) {
  try {
    // Only what the UI needs; never anything secret.
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(u));
  } catch (_) {
    /* the copy is a convenience; the session still works without it */
  }
}

export function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading'); // 'loading' | 'signedOut' | 'signedIn'
  const [user, setUser] = useState(null);
  const [bootError, setBootError] = useState(null); // set when the session could not be checked (offline)
  const mounted = useRef(true);

  const clearSession = useCallback(async () => {
    setAuthToken(null);
    await removeToken();
    if (!mounted.current) return;
    setUser(null);
    setStatus('signedOut');
  }, []);

  // Reopening the app makes NO network call. The token's own exp claim is checked on the phone, and the saved
  // user copy is loaded. The server still checks the token on every request, so an expired or suspended
  // account is signed out the first time it talks to the server (see api/client.js).
  const boot = useCallback(async () => {
    setBootError(null);
    setStatus('loading');
    const token = await readToken();
    if (!token || isTokenExpired(token)) return clearSession();
    const saved = await readUser();
    if (!saved) return clearSession(); // no saved copy (older install): sign in again once
    setAuthToken(token);
    if (!mounted.current) return undefined;
    setUser(saved);
    setStatus('signedIn');
    return undefined;
  }, [clearSession]);

  useEffect(() => {
    mounted.current = true;
    onUnauthorized(() => {
      clearSession();
    });
    boot();
    return () => {
      mounted.current = false;
      onUnauthorized(null);
    };
  }, [boot, clearSession]);

  const requestOtp = useCallback((email) => api.post('/auth/request-otp', { email }), []);

  const verifyOtp = useCallback(async (email, otp) => {
    const res = await api.post('/auth/verify-otp', { email, otp });
    await saveToken(res.token);
    await saveUser(res.user);
    setAuthToken(res.token);
    setUser(res.user);
    setStatus('signedIn');
    return res.user;
  }, []);

  // Used after profile edits: keeps the saved copy in step with what the screens show.
  const updateUser = useCallback((u) => {
    setUser(u);
    if (u) saveUser(u);
  }, []);

  const refreshUser = useCallback(async () => {
    const res = await api.get('/auth/me');
    updateUser(res.user);
    return res.user;
  }, [updateUser]);

  // Logout removes the JWT from SecureStore and resets all state.
  const logout = useCallback(() => clearSession(), [clearSession]);

  const value = useMemo(
    () => ({ status, user, bootError, requestOtp, verifyOtp, refreshUser, setUser: updateUser, logout, retryBoot: boot }),
    [status, user, bootError, requestOtp, verifyOtp, refreshUser, updateUser, logout, boot]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
