import { NextResponse } from 'next/server';
import { createServiceRoleSupabaseClient } from '@/lib/supabaseServer';
import { requireAdmin } from '@/lib/routeGuards';

export async function GET(request: Request) {
  const adminCheck = await requireAdmin();
  if ('error' in adminCheck && adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const limit = Number(searchParams.get('limit') ?? 20);
    const serviceSupabase = createServiceRoleSupabaseClient();

    let query = serviceSupabase
      .from('users')
      .select('id, email, name, role, student_id, employee_id, department, created_at')
      .order('created_at', { ascending: false })
      .limit(Number.isNaN(limit) ? 20 : limit);

    if (role) {
      query = query.eq('role', role);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ users: data ?? [] });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load users.' },
      { status: 500 }
    );
  }
}
