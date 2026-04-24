import { NextResponse } from 'next/server';
import { createServiceRoleSupabaseClient } from '@/lib/supabaseServer';
import { requireAdmin } from '@/lib/routeGuards';

type AcademicEntity = 'semester' | 'section' | 'subject';

function isAcademicEntity(value: string): value is AcademicEntity {
  return ['semester', 'section', 'subject'].includes(value);
}

export async function GET() {
  const adminCheck = await requireAdmin();
  if ('error' in adminCheck && adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const serviceSupabase = createServiceRoleSupabaseClient();

    const [{ data: semesters, error: semestersError }, { data: sections, error: sectionsError }, { data: subjects, error: subjectsError }] =
      await Promise.all([
        serviceSupabase
          .from('semesters')
          .select('id, name, start_date, end_date, is_active, created_at')
          .order('start_date', { ascending: true }),
        serviceSupabase
          .from('sections')
          .select('id, name, semester_id, capacity, created_at, semesters(name)')
          .order('created_at', { ascending: false }),
        serviceSupabase
          .from('subjects')
          .select('id, name, code, semester_id, credits, created_at, semesters(name)')
          .order('created_at', { ascending: false }),
      ]);

    const firstError = semestersError || sectionsError || subjectsError;
    if (firstError) {
      return NextResponse.json({ error: firstError.message }, { status: 500 });
    }

    return NextResponse.json({
      semesters: semesters ?? [],
      sections: sections ?? [],
      subjects: subjects ?? [],
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load academic data.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const adminCheck = await requireAdmin();
  if ('error' in adminCheck && adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const body = await request.json();
    const entity = String(body.entity ?? '');

    if (!isAcademicEntity(entity)) {
      return NextResponse.json({ error: 'Invalid academic entity.' }, { status: 400 });
    }

    const serviceSupabase = createServiceRoleSupabaseClient();

    if (entity === 'semester') {
      const name = String(body.name ?? '').trim();
      const startDate = String(body.start_date ?? '').trim();
      const endDate = String(body.end_date ?? '').trim();
      const isActive = Boolean(body.is_active);

      if (!name || !startDate || !endDate) {
        return NextResponse.json({ error: 'Semester name, start date, and end date are required.' }, { status: 400 });
      }

      const { data, error } = await serviceSupabase
        .from('semesters')
        .insert([{ name, start_date: startDate, end_date: endDate, is_active: isActive }])
        .select('id, name, start_date, end_date, is_active, created_at')
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({ item: data }, { status: 201 });
    }

    if (entity === 'section') {
      const name = String(body.name ?? '').trim();
      const semesterId = String(body.semester_id ?? '').trim();
      const capacity = Number(body.capacity ?? 0);

      if (!name || !semesterId || Number.isNaN(capacity) || capacity <= 0) {
        return NextResponse.json({ error: 'Section name, semester, and a valid capacity are required.' }, { status: 400 });
      }

      const { data, error } = await serviceSupabase
        .from('sections')
        .insert([{ name, semester_id: semesterId, capacity }])
        .select('id, name, semester_id, capacity, created_at, semesters(name)')
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({ item: data }, { status: 201 });
    }

    const name = String(body.name ?? '').trim();
    const code = String(body.code ?? '').trim().toUpperCase();
    const semesterId = String(body.semester_id ?? '').trim();
    const credits = Number(body.credits ?? 0);

    if (!name || !code || !semesterId || Number.isNaN(credits) || credits <= 0) {
      return NextResponse.json({ error: 'Subject name, code, semester, and valid credits are required.' }, { status: 400 });
    }

    const { data, error } = await serviceSupabase
      .from('subjects')
      .insert([{ name, code, semester_id: semesterId, credits }])
      .select('id, name, code, semester_id, credits, created_at, semesters(name)')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ item: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create academic record.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const adminCheck = await requireAdmin();
  if ('error' in adminCheck && adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const body = await request.json();
    const entity = String(body.entity ?? '');
    const id = String(body.id ?? '').trim();

    if (!isAcademicEntity(entity) || !id) {
      return NextResponse.json({ error: 'A valid entity and id are required.' }, { status: 400 });
    }

    const serviceSupabase = createServiceRoleSupabaseClient();

    if (entity === 'semester') {
      const { data, error } = await serviceSupabase
        .from('semesters')
        .update({
          name: String(body.name ?? '').trim(),
          start_date: String(body.start_date ?? '').trim(),
          end_date: String(body.end_date ?? '').trim(),
          is_active: Boolean(body.is_active),
        })
        .eq('id', id)
        .select('id, name, start_date, end_date, is_active, created_at')
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({ item: data });
    }

    if (entity === 'section') {
      const { data, error } = await serviceSupabase
        .from('sections')
        .update({
          name: String(body.name ?? '').trim(),
          semester_id: String(body.semester_id ?? '').trim(),
          capacity: Number(body.capacity ?? 0),
        })
        .eq('id', id)
        .select('id, name, semester_id, capacity, created_at, semesters(name)')
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({ item: data });
    }

    const { data, error } = await serviceSupabase
      .from('subjects')
      .update({
        name: String(body.name ?? '').trim(),
        code: String(body.code ?? '').trim().toUpperCase(),
        semester_id: String(body.semester_id ?? '').trim(),
        credits: Number(body.credits ?? 0),
      })
      .eq('id', id)
      .select('id, name, code, semester_id, credits, created_at, semesters(name)')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ item: data });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update academic record.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const adminCheck = await requireAdmin();
  if ('error' in adminCheck && adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const { searchParams } = new URL(request.url);
    const entity = searchParams.get('entity') ?? '';
    const id = searchParams.get('id') ?? '';

    if (!isAcademicEntity(entity) || !id) {
      return NextResponse.json({ error: 'A valid entity and id are required.' }, { status: 400 });
    }

    const serviceSupabase = createServiceRoleSupabaseClient();
    const table = entity === 'semester' ? 'semesters' : entity === 'section' ? 'sections' : 'subjects';
    const { error } = await serviceSupabase.from(table).delete().eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete academic record.' },
      { status: 500 }
    );
  }
}
