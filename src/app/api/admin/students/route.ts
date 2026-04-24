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
      .select('id, email, name, role, student_id, programme, semester, section, created_at')
      .eq('role', 'student')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ students: data ?? [] });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load students.' },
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
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const enrollmentId = String(body.enrollmentId ?? '').trim();
    const programme = String(body.programme ?? '').trim();
    const semester = String(body.semester ?? '').trim();
    const section = String(body.section ?? '').trim();

    if (!name || !email || !password || !enrollmentId) {
      return NextResponse.json({ error: 'Name, email, password, and enrollment ID are required.' }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'A valid email address is required.' }, { status: 400 });
    }

    if (!isStrongPassword(password)) {
      return NextResponse.json({ error: 'Password must be at least 8 characters long.' }, { status: 400 });
    }

    const serviceSupabase = createServiceRoleSupabaseClient();

    // Check for existing student
    const { data: existingStudent, error: existingStudentError } = await serviceSupabase
      .from('users')
      .select('id')
      .or(`email.eq."${email}",student_id.eq."${enrollmentId}"`)
      .maybeSingle();

    if (existingStudentError) {
      return NextResponse.json({ error: existingStudentError.message }, { status: 500 });
    }

    if (existingStudent) {
      return NextResponse.json(
        { error: 'A student with this email or enrollment ID already exists.' },
        { status: 409 }
      );
    }

    // Create auth account
    const { data: authData, error: authError } = await serviceSupabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        name,
        role: 'student',
        student_id: enrollmentId,
        programme,
        semester,
        section,
      },
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message || 'Failed to create student authentication.' },
        { status: 400 }
      );
    }

    const studentId = authData.user.id;

    // Create database profile
    const { error: insertError } = await serviceSupabase.from('users').insert([
      {
        id: studentId,
        email,
        name,
        role: 'student',
        student_id: enrollmentId,
        programme,
        semester,
        section,
      },
    ]);

    if (insertError) {
      await serviceSupabase.auth.admin.deleteUser(studentId);
      return NextResponse.json(
        { error: `Student created in Auth but profile insert failed: ${insertError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        student: {
          id: studentId,
          name,
          email,
          role: 'student',
          student_id: enrollmentId,
          programme,
          semester,
          section,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create student.' },
      { status: 500 }
    );
  }
}
