'use client';

import React, { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabaseClient';

type UserRole = 'admin' | 'teacher' | 'student';

interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthUserLike {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
}

interface AuthResult {
  data: { user: UserProfile | null } | null;
  error: { message: string } | null;
}

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  signUp: (
    email: string,
    password: string,
    name: string,
    role: 'student' | 'teacher',
    userData?: Record<string, unknown>
  ) => Promise<AuthResult>;
  createUserProfile: (
    userId: string,
    email: string,
    name: string,
    role: 'student' | 'teacher',
    userData?: Record<string, unknown>
  ) => Promise<{ error: { message: string } | null }>;
  refreshUser: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getUserFacingError(error: unknown, fallback: string) {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }

  return fallback;
}

function normaliseProfile(profile: Record<string, unknown>): UserProfile {
  return {
    id: String(profile.id),
    email: String(profile.email ?? ''),
    name: String(profile.name ?? ''),
    role: profile.role as UserRole,
  };
}

function getRoleFromMetadata(user: AuthUserLike): UserRole | null {
  const role = user.user_metadata?.role;
  return role === 'admin' || role === 'teacher' || role === 'student' ? role : null;
}

function profileFromAuthUser(user: AuthUserLike, fallbackRole?: UserRole | null): UserProfile {
  const resolvedRole = fallbackRole ?? getRoleFromMetadata(user) ?? 'student';

  return {
    id: user.id,
    email: user.email ?? '',
    name: typeof user.user_metadata?.name === 'string' ? user.user_metadata.name : user.email ?? 'User',
    role: resolvedRole,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const createUserProfile = useCallback(async (
    userId: string,
    email: string,
    name: string,
    role: 'student' | 'teacher',
    userData?: Record<string, unknown>
  ) => {
    try {
      const payload: Record<string, unknown> = {
        id: userId,
        email,
        name,
        role,
      };

      if (userData?.student_id) payload.student_id = userData.student_id;
      if (userData?.semester) payload.semester = userData.semester;
      if (userData?.section) payload.section = userData.section;
      if (userData?.programme) payload.programme = userData.programme;
      if (userData?.employee_id) payload.employee_id = userData.employee_id;

      const { error } = await supabase.from('users').upsert([payload], { onConflict: 'id' });

      if (error) {
        return { error: { message: error.message } };
      }

      return { error: null };
    } catch (error) {
      return { error: { message: getUserFacingError(error, 'Unable to create your profile.') } };
    }
  }, []);

  const fetchUserData = useCallback(async (userId: string): Promise<UserProfile | null> => {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, name, role')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message || 'Unable to load your profile.');
    }

    if (!data) {
      return null;
    }

    const profile = normaliseProfile(data as Record<string, unknown>);
    return profile;
  }, []);

  const resolveUserProfile = useCallback(
    async (authUser: AuthUserLike, fallbackRole?: UserRole | null): Promise<UserProfile> => {
      const dbProfile = await fetchUserData(authUser.id);

      if (dbProfile) {
        setUser(dbProfile);
        return dbProfile;
      }

      const authProfile = profileFromAuthUser(authUser, fallbackRole);

      if (authProfile.role === 'student') {
        try {
          await createUserProfile(
            authProfile.id,
            authProfile.email,
            authProfile.name,
            'student',
            authUser.user_metadata ?? undefined
          );
          const repairedProfile = await fetchUserData(authProfile.id);
          if (repairedProfile) {
            setUser(repairedProfile);
            return repairedProfile;
          }
        } catch {
          // Fall back to auth metadata below.
        }
      }

      setUser(authProfile);
      return authProfile;
    },
    [createUserProfile, fetchUserData]
  );

  const refreshUser = useCallback(async () => {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) {
      setUser(null);
      throw new Error(error.message || 'Unable to load your session.');
    }

    if (!session?.user) {
      setUser(null);
      return null;
    }

    return resolveUserProfile(session.user as AuthUserLike);
  }, [resolveUserProfile]);

  useEffect(() => {
    let isMounted = true;

    const loadInitialSession = async () => {
      try {
        await refreshUser();
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadInitialSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!isMounted) {
        return;
      }

      if (!session?.user) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        await resolveUserProfile(session.user as AuthUserLike);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [refreshUser, resolveUserProfile]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        return { data: null, error: { message: error.message } };
      }

      if (!data.user) {
        return { data: null, error: { message: 'Sign in failed.' } };
      }

      const profile = await resolveUserProfile(data.user as AuthUserLike);
      return { data: { user: profile }, error: null };
    } catch (error) {
      return { data: null, error: { message: getUserFacingError(error, 'An error occurred during sign in.') } };
    }
  }, [resolveUserProfile]);

  const signOut = useCallback(async () => {
    console.log('[AuthContext] Initiating logout...');
    try {
      setLoading(true);
      
      // Clear Supabase session on server
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.warn('[AuthContext] Supabase signOut warning:', error.message);
      }
      
      // Nuclear clear of all local data
      if (typeof window !== 'undefined') {
        localStorage.clear();
        sessionStorage.clear();
        
        // Clear all cookies as well
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
          const cookie = cookies[i];
          const eqPos = cookie.indexOf('=');
          const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
          document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
        }
        
        console.log('[AuthContext] Local state cleared, redirecting...');
        window.location.href = '/';
      }
    } catch (err) {
      console.error('[AuthContext] Logout exception:', err);
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    } finally {
      setUser(null);
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (
    email: string,
    password: string,
    name: string,
    role: 'student' | 'teacher',
    userData?: Record<string, unknown>
  ): Promise<AuthResult> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role,
            ...userData,
          },
        },
      });

      if (error) {
        return { data: null, error: { message: error.message } };
      }

      if (!data.user) {
        return { data: null, error: { message: 'Sign up failed.' } };
      }

      const profileResult = await createUserProfile(data.user.id, email, name, role, userData);
      if (profileResult.error) {
        return { data: null, error: profileResult.error };
      }

      const profile = await resolveUserProfile(
        {
          id: data.user.id,
          email,
          user_metadata: {
            name,
            role,
            ...userData,
          },
        },
        role
      );

      return { data: { user: profile }, error: null };
    } catch (error) {
      return { data: null, error: { message: getUserFacingError(error, 'An error occurred during sign up.') } };
    }
  }, [createUserProfile, resolveUserProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        loading,
        signIn,
        signOut,
        signUp,
        createUserProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
