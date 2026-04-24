import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const protectedRouteMatchers = [
  { prefix: '/admin', role: 'admin' },
  { prefix: '/teacher', role: 'teacher' },
  { prefix: '/student', role: 'student' },
];

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error('Supabase environment variables are not configured.');
  }

  return { url, anonKey };
}

function getRoleHome(role: string | undefined) {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'teacher':
      return '/teacher/dashboard';
    case 'student':
      return '/student/dashboard';
    default:
      return '/';
  }
}

async function resolveUserRole(
  supabase: ReturnType<typeof createServerClient>,
  user: { id: string; user_metadata?: Record<string, unknown> }
) {
  const metadataRole = typeof user.user_metadata?.role === 'string' ? user.user_metadata.role : undefined;

  if (metadataRole) {
    return metadataRole;
  }

  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
  return profile?.role as string | undefined;
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const { url, anonKey } = getSupabaseConfig();
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const currentProtectedRoute = protectedRouteMatchers.find(({ prefix }) => pathname.startsWith(prefix));

  if (!currentProtectedRoute) {
    if (user && (pathname === '/login' || pathname === '/register')) {
      const role = await resolveUserRole(supabase, user);
      return NextResponse.redirect(new URL(getRoleHome(role), request.url));
    }

    return response;
  }

  if (!user) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = await resolveUserRole(supabase, user);

  if (role !== currentProtectedRoute.role) {
    return NextResponse.redirect(new URL(getRoleHome(role), request.url));
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
