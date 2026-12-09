// Accounts: email/password sign-up and log-in through Supabase Auth, plus a local guest mode.
// Admin access is decided by the database (profiles.role = 'admin'), never by the app itself.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isOnline } from './supabase.js';

const GUEST_KEY = 'xflora:guest';
const AuthContext = createContext(null);

async function loadProfile(userId) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [guest, setGuest] = useState(() => localStorage.getItem(GUEST_KEY) === '1');
  const [ready, setReady] = useState(!isOnline);
  // True after the user opens a password-reset link: they must choose a new password.
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !session?.user) { setProfile(null); return; }
    loadProfile(session.user.id).then(setProfile).catch(() => setProfile(null));
  }, [session]);

  const signUp = useCallback(async ({ name, email, password }) => {
    if (!supabase) throw new Error('offline');
    const { data, error } = await supabase.auth.signUp({
      email, password, options: { data: { display_name: name } },
    });
    if (error) throw error;
    // No session means Supabase wants the email address confirmed first.
    return { needsConfirm: !data.session };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    if (!supabase) throw new Error('offline');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    localStorage.removeItem(GUEST_KEY);
    setGuest(false);
    return data;
  }, []);

  // Admin log-in: signs in, then refuses unless the database marks the account as admin.
  const signInAdmin = useCallback(async ({ email, password }) => {
    if (!supabase) throw new Error('offline');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const p = await loadProfile(data.user.id);
    if (p?.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('not-admin');
    }
    setProfile(p);
    return p;
  }, []);

  const resetPassword = useCallback(async (email) => {
    if (!supabase) throw new Error('offline');
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password) => {
    if (!supabase) throw new Error('offline');
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    setRecovering(false);
  }, []);

  const continueAsGuest = useCallback(() => {
    localStorage.setItem(GUEST_KEY, '1');
    setGuest(true);
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem(GUEST_KEY);
    setGuest(false);
    if (supabase) await supabase.auth.signOut();
  }, []);

  const user = session?.user || null;
  const value = {
    ready, user, profile, guest: guest && !user,
    isAdmin: profile?.role === 'admin',
    signedIn: Boolean(user) || guest,
    displayName: profile?.display_name || user?.user_metadata?.display_name || user?.email || '',
    recovering, signUp, signIn, signInAdmin, resetPassword, updatePassword, continueAsGuest, signOut,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
