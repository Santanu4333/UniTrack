import { NextResponse } from 'next/server';
import { createServiceRoleSupabaseClient } from '@/lib/supabaseServer';
import { requireAdmin } from '@/lib/routeGuards';

type ImportEntity = 'students' | 'teachers' | 'attendance';

function escapeCsvValue(value: unknown) {
  const text = String(value ?? '');
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function toCsv(headers: string[], rows: Record<string, unknown>[]) {
  const lines = [headers.join(',')];
  rows.forEach((row) => {
    lines.push(headers.map((header) => escapeCsvValue(row[header])).join(','));
  });
  return lines.join('\n');
}

async function writeHistory(
  serviceSupabase: ReturnType<typeof createServiceRoleSupabaseClient>,
  values: Record<string, unknown>
) {
  try {
    await serviceSupabase.from('admin_import_export_logs').insert([values]);
  } catch {}
}

export async function GET(request: Request) {
  const adminCheck = await requireAdmin();
  if ('error' in adminCheck && adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const history = searchParams.get('history');
    const serviceSupabase = createServiceRoleSupabaseClient();

    if (history === '1') {
      const { data, error } = await serviceSupabase
        .from('admin_import_export_logs')
        .select('id, action, entity_type, file_name, records_processed, records_succeeded, records_failed, created_at')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) {
        return NextResponse.json({ history: [], warning: 'History table is not available yet.' });
      }

      return NextResponse.json({ history: data ?? [] });
    }

    if (!type || !['students', 'teachers', 'attendance'].includes(type)) {
      return NextResponse.json({ error: 'A valid export type is required.' }, { status: 400 });
    }

    let csv = '';
    if (type === 'students') {
      const { data, error } = await serviceSupabase
        .from('users')
        .select('name, email, student_id, semester, section, programme, created_at')
        .eq('role', 'student')
        .order('created_at', { ascending: false });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      csv = toCsv(['name', 'email', 'student_id', 'semester', 'section', 'programme', 'created_at'], data ?? []);
    }

    if (type === 'teachers') {
      const { data, error } = await serviceSupabase
        .from('users')
        .select('name, email, employee_id, department, phone, created_at')
        .eq('role', 'teacher')
        .order('created_at', { ascending: false });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      csv = toCsv(['name', 'email', 'employee_id', 'department', 'phone', 'created_at'], data ?? []);
    }

    if (type === 'attendance') {
      const { data, error } = await serviceSupabase
        .from('attendance_records')
        .select('status, date, created_at, student_id, qr_code_id, time_slots(day, start_time, end_time, sections(name), subjects(name, code))')
        .order('created_at', { ascending: false })
        .limit(5000);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const rows = (data ?? []).map((record) => {
        const timeSlot = Array.isArray(record.time_slots) ? record.time_slots[0] : record.time_slots;
        const section = Array.isArray(timeSlot?.sections) ? timeSlot.sections[0] : timeSlot?.sections;
        const subject = Array.isArray(timeSlot?.subjects) ? timeSlot.subjects[0] : timeSlot?.subjects;

        return {
          status: record.status,
          date: record.date,
          student_id: record.student_id,
          qr_code_id: record.qr_code_id,
          day: timeSlot?.day ?? '',
          start_time: timeSlot?.start_time ?? '',
          end_time: timeSlot?.end_time ?? '',
          section: section?.name ?? '',
          subject: subject?.name ?? '',
          subject_code: subject?.code ?? '',
          created_at: record.created_at,
        };
      });

      csv = toCsv(
        ['status', 'date', 'student_id', 'qr_code_id', 'day', 'start_time', 'end_time', 'section', 'subject', 'subject_code', 'created_at'],
        rows
      );
    }

    const rowCount = csv ? Math.max(csv.split('\n').length - 1, 0) : 0;
    await writeHistory(serviceSupabase, {
      action: 'export',
      entity_type: type,
      file_name: `${type}-export.csv`,
      records_processed: rowCount,
      records_succeeded: rowCount,
      records_failed: 0,
      created_by: adminCheck.userId,
    });

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${type}-export.csv"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to export data.' },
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
    const entityType = String(body.entityType ?? '') as ImportEntity;
    const rows = Array.isArray(body.rows) ? body.rows : [];
    const fileName = String(body.fileName ?? 'uploaded.csv');

    if (!['students', 'teachers'].includes(entityType)) {
      return NextResponse.json({ error: 'Only student and teacher imports are supported.' }, { status: 400 });
    }

    if (!rows.length) {
      return NextResponse.json({ error: 'No rows were provided for import.' }, { status: 400 });
    }

    const serviceSupabase = createServiceRoleSupabaseClient();
    let successCount = 0;
    const errors: string[] = [];

    for (const [index, rawRow] of rows.entries()) {
      const row = rawRow as Record<string, unknown>;
      const name = String(row.name ?? '').trim();
      const email = String(row.email ?? '').trim().toLowerCase();
      const password = String(row.password ?? '').trim();

      if (!name || !email || !password) {
        errors.push(`Row ${index + 2}: name, email, and password are required.`);
        continue;
      }

      const role = entityType === 'teachers' ? 'teacher' : 'student';
      const duplicateField = entityType === 'teachers' ? 'employee_id' : 'student_id';
      const duplicateValue = String(row[duplicateField] ?? '').trim();

      if (!duplicateValue) {
        errors.push(`Row ${index + 2}: ${duplicateField} is required.`);
        continue;
      }

      const { data: existingUser } = await serviceSupabase
        .from('users')
        .select('id')
        .or(`email.eq.${email},${duplicateField}.eq.${duplicateValue}`)
        .maybeSingle();

      if (existingUser) {
        errors.push(`Row ${index + 2}: a user with this email or ${duplicateField} already exists.`);
        continue;
      }

      const { data: authData, error: authError } = await serviceSupabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          name,
          role,
        },
      });

      if (authError || !authData.user) {
        errors.push(`Row ${index + 2}: ${authError?.message ?? 'Failed to create auth user.'}`);
        continue;
      }

      const profile =
        entityType === 'teachers'
          ? {
              id: authData.user.id,
              email,
              name,
              role,
              employee_id: duplicateValue,
              department: String(row.department ?? '').trim() || null,
              phone: String(row.phone ?? '').trim() || null,
            }
          : {
              id: authData.user.id,
              email,
              name,
              role,
              student_id: duplicateValue,
              semester: String(row.semester ?? '').trim() || null,
              section: String(row.section ?? '').trim() || null,
              programme: String(row.programme ?? '').trim() || null,
            };

      const { error: insertError } = await serviceSupabase.from('users').insert([profile]);

      if (insertError) {
        await serviceSupabase.auth.admin.deleteUser(authData.user.id);
        errors.push(`Row ${index + 2}: ${insertError.message}`);
        continue;
      }

      successCount += 1;
    }

    await writeHistory(serviceSupabase, {
      action: 'import',
      entity_type: entityType,
      file_name: fileName,
      records_processed: rows.length,
      records_succeeded: successCount,
      records_failed: rows.length - successCount,
      created_by: adminCheck.userId,
      details: { errors: errors.slice(0, 20) },
    });

    return NextResponse.json({
      successCount,
      failureCount: rows.length - successCount,
      errors,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to import data.' },
      { status: 500 }
    );
  }
}
