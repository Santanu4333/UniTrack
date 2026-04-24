import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { supabase } from '../lib/supabase';

export type UserRole = 'admin' | 'teacher' | 'student';

export interface AppUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readRole(input: unknown): UserRole | null {
  return input === 'admin' || input === 'teacher' || input === 'student' ? input : null;
}

async function fetchProfile(userId: string): Promise<AppUser | null> {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, name, role')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    email: data.email ?? '',
    name: data.name ?? '',
    role: readRole(data.role) ?? 'student',
  };
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          throw error;
        }

        if (!data.session?.user) {
          if (active) {
            setUser(null);
          }
          return;
        }

        const dbUser = await fetchProfile(data.session.user.id);
        if (active) {
          setUser(
            dbUser ?? {
              id: data.session.user.id,
              email: data.session.user.email ?? '',
              name:
                typeof data.session.user.user_metadata?.name === 'string'
                  ? data.session.user.user_metadata.name
                  : data.session.user.email ?? 'User',
              role: readRole(data.session.user.user_metadata?.role) ?? 'student',
            }
          );
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) {
        return;
      }

      if (!session?.user) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const dbUser = await fetchProfile(session.user.id);
        setUser(
          dbUser ?? {
            id: session.user.id,
            email: session.user.email ?? '',
            name:
              typeof session.user.user_metadata?.name === 'string'
                ? session.user.user_metadata.name
                : session.user.email ?? 'User',
            role: readRole(session.user.user_metadata?.role) ?? 'student',
          }
        );
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signIn: async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          return { error: error.message };
        }

        if (!data.user) {
          return { error: 'Login failed.' };
        }

        return { error: null };
      },
      signOut: async () => {
        await supabase.auth.signOut();
        setUser(null);
      },
    }),
    [loading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
}
