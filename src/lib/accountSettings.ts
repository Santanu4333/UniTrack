import { supabase } from '@/lib/supabaseClient';

export async function getCurrentSessionUser() {
  const sessionResult = await supabase.auth.getSession();
  return sessionResult.data?.session?.user ?? null;
}

export async function fetchOrCreateUserSettings<T extends object>(
  userId: string,
  defaults: T
): Promise<T> {
  const { data, error } = await supabase.from('user_settings').select('*').eq('user_id', userId).maybeSingle();

  if (error) {
    throw error;
  }

  if (data) {
    return data as T;
  }

  const insertPayload = {
    user_id: userId,
    ...defaults,
  };

  const { data: inserted, error: insertError } = await supabase
    .from('user_settings')
    .insert(insertPayload)
    .select('*')
    .single();

  if (insertError) {
    throw insertError;
  }

  return inserted as T;
}

export async function updateCurrentUserSettings<T extends object>(userId: string, settings: T) {
  const { error } = await supabase.from('user_settings').update(settings).eq('user_id', userId);

  if (error) {
    throw error;
  }
}

export async function changeCurrentUserPassword(currentPassword: string, newPassword: string) {
  const user = await getCurrentSessionUser();

  if (!user?.email) {
    throw new Error('You must be logged in to change your password.');
  }

  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });

  if (reauthError) {
    throw new Error('Current password is incorrect.');
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (updateError) {
    throw updateError;
  }
}
