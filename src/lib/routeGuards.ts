import { NextResponse } from 'next/server';
import { createRouteHandlerSupabaseClient, createServiceRoleSupabaseClient } from '@/lib/supabaseServer';

type RouteGuardResult = {
  error?: NextResponse;
  userId?: string;
  role?: string;
};

async function resolveRequestUser(request?: Request) {
  const authHeader = request?.headers.get('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (bearerToken) {
    const serviceSupabase = createServiceRoleSupabaseClient();
    const {
      data: { user },
      error,
    } = await serviceSupabase.auth.getUser(bearerToken);

    if (!error && user) {
      return { user };
    }
  }

  const supabase = await createRouteHandlerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }

  return { user };
}

export async function requireRole(allowedRoles: string[], request?: Request): Promise<RouteGuardResult> {
  const userResult = await resolveRequestUser(request);
  if ('error' in userResult && userResult.error) {
    return userResult;
  }

  const { user } = userResult;

  let role = user.user_metadata?.role as string | undefined;

  if (!role) {
    const serviceSupabase = createServiceRoleSupabaseClient();
    const { data: profile, error: profileError } = await serviceSupabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return { error: NextResponse.json({ error: 'Unable to verify your account role.' }, { status: 403 }) };
    }

    role = profile.role;
  }

  if (!role || !allowedRoles.includes(role)) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  }

  return { userId: user.id, role };
}

export async function requireAdmin(request?: Request) {
  return requireRole(['admin'], request);
}
