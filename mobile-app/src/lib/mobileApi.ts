import { supabase } from './supabase';

const webAppUrl = process.env.EXPO_PUBLIC_WEB_APP_URL?.trim() ?? '';

function getBaseUrl() {
  if (!webAppUrl) {
    throw new Error('EXPO_PUBLIC_WEB_APP_URL is not configured for mobile admin actions.');
  }

  return webAppUrl.replace(/\/$/, '');
}

async function getAccessToken() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error('You must be logged in to use this admin action.');
  }

  return session.access_token;
}

export async function mobileApiFetch(path: string, init?: RequestInit) {
  const token = await getAccessToken();
  const response = await fetch(`${getBaseUrl()}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });

  const text = await response.text();
  const data = text ? (JSON.parse(text) as unknown) : null;

  if (!response.ok) {
    const errorMessage =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : 'The request failed.';
    throw new Error(errorMessage);
  }

  return data;
}
