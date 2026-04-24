import { NextResponse } from 'next/server';
import { createServiceRoleSupabaseClient } from '@/lib/supabaseServer';
import { requireAdmin } from '@/lib/routeGuards';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongPassword(password: string) {
  return password.length >= 8;
}

export async function GET(request: Request) {
  const adminCheck = await requireAdmin(request);
  if (adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const serviceSupabase = createServiceRoleSupabaseClient();
    const { data, error } = await serviceSupabase
      .from('users')
      .select('id, email, name, role, employee_id, created_at')
      .eq('role', 'teacher')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: authUsersData, error: authUsersError } = await serviceSupabase.auth.admin.listUsers();

    if (authUsersError) {
      return NextResponse.json({ error: authUsersError.message }, { status: 500 });
    }

    const authLookup = new Map(
      (authUsersData.users ?? []).map((user) => [
        user.id,
        {
          department:
            typeof user.user_metadata?.department === 'string' ? user.user_metadata.department : null,
          phone: typeof user.user_metadata?.phone === 'string' ? user.user_metadata.phone : null,
        },
      ])
    );

    const teachers = (data ?? []).map((teacher) => {
      const metadata = authLookup.get(teacher.id);
      return {
        ...teacher,
        department: metadata?.department ?? null,
        phone: metadata?.phone ?? null,
      };
    });

    return NextResponse.json({ teachers });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load teachers.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const adminCheck = await requireAdmin(request);
  if (adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const body = await request.json();
    console.log('[API/Admin/Teachers] Creating teacher:', body.email);
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const employeeId = String(body.employeeId ?? '').trim();
    const department = String(body.department ?? '').trim();
    const phone = String(body.phone ?? '').trim();

    if (!name) {
      return NextResponse.json({ error: 'Teacher name is required.' }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'A valid email address is required.' }, { status: 400 });
    }

    if (!isStrongPassword(password)) {
      return NextResponse.json({ error: 'Password must be at least 8 characters long.' }, { status: 400 });
    }

    if (!employeeId) {
      return NextResponse.json({ error: 'Employee ID is required.' }, { status: 400 });
    }

    const serviceSupabase = createServiceRoleSupabaseClient();

    const { data: existingTeacher, error: existingTeacherError } = await serviceSupabase
      .from('users')
      .select('id')
      .or(`email.eq."${email}",employee_id.eq."${employeeId}"`)
      .maybeSingle();

    if (existingTeacherError) {
      return NextResponse.json({ error: existingTeacherError.message }, { status: 500 });
    }

    if (existingTeacher) {
      return NextResponse.json(
        { error: 'A teacher with this email or employee ID already exists.' },
        { status: 409 }
      );
    }

    const { data: authData, error: authError } = await serviceSupabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        name,
        role: 'teacher',
        employee_id: employeeId,
        department: department || null,
        phone: phone || null,
      },
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message || 'Failed to create teacher authentication.' },
        { status: 400 }
      );
    }

    const teacherId = authData.user.id;

    const { error: insertError } = await serviceSupabase.from('users').insert([
      {
        id: teacherId,
        email,
        name,
        role: 'teacher',
        employee_id: employeeId,
      },
    ]);
    console.log('[API/Admin/Teachers] DB profile created');

    if (insertError) {
      await serviceSupabase.auth.admin.deleteUser(teacherId);
      return NextResponse.json(
        { error: `Teacher created in Auth but profile insert failed: ${insertError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        teacher: {
          id: teacherId,
          name,
          email,
          role: 'teacher',
          employee_id: employeeId,
          department: department || null,
          phone: phone || null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create teacher.' },
      { status: 500 }
    );
  }
}
