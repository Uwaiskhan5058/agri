import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isDemoMode } from '../../lib/supabase';

const AuthContext = createContext(null);

/* Demo mode user storage */
const DEMO_STORAGE_KEY = 'agribridge_demo_users';
const DEMO_SESSION_KEY = 'agribridge_demo_session';

function getDemoUsers() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) || '[]');
  } catch { return []; }
}

function saveDemoUsers(users) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(users));
}

function getDemoSession() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_SESSION_KEY));
  } catch { return null; }
}

function saveDemoSession(session) {
  if (session) {
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(DEMO_SESSION_KEY);
  }
}

function generateId() {
  return 'demo-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now();
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      const session = getDemoSession();
      if (session) {
        setUser(session);
        setProfile(session);
      }
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (data) setProfile(data);
  }

  async function signUp(email, password, metadata) {
    if (isDemoMode) {
      const users = getDemoUsers();
      const existing = users.find(u => u.email === email);
      if (existing) {
        return { error: { message: 'An account with this email already exists' } };
      }
      const newUser = {
        id: generateId(),
        email,
        name: metadata.name,
        role: metadata.role,
        phone: metadata.phone || '',
        location: metadata.location || '',
        created_at: new Date().toISOString()
      };
      users.push({ ...newUser, password });
      saveDemoUsers(users);
      const sessionUser = { ...newUser };
      delete sessionUser.password;
      saveDemoSession(sessionUser);
      setUser(sessionUser);
      setProfile(sessionUser);
      return { data: sessionUser, error: null };
    }

    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error };
    if (data.user) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: data.user.id,
        name: metadata.name,
        role: metadata.role,
        phone: metadata.phone || '',
        location: metadata.location || ''
      });
      if (profileError) return { error: profileError };
      await fetchProfile(data.user.id);
    }
    return { data, error: null };
  }

  async function signIn(email, password) {
    if (isDemoMode) {
      const users = getDemoUsers();
      const found = users.find(u => u.email === email && u.password === password);
      if (!found) {
        return { error: { message: 'Please check your email and password and try again' } };
      }
      const sessionUser = { ...found };
      delete sessionUser.password;
      saveDemoSession(sessionUser);
      setUser(sessionUser);
      setProfile(sessionUser);
      return { data: sessionUser, error: null };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error };
    return { data, error: null };
  }

  async function signOut() {
    if (isDemoMode) {
      saveDemoSession(null);
      setUser(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
