import { NextResponse } from 'next/server';
import { createServiceRoleSupabaseClient } from '@/lib/supabaseServer';
import { requireAdmin } from '@/lib/routeGuards';


/**
 * Get current day name in a specific timezone (default IST +5:30)
 */
function getCurrentDayName(timeZone = 'Asia/Kolkata') {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone }).format(new Date());
}

export async function GET() {
  const adminCheck = await requireAdmin();
  if ('error' in adminCheck && adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const serviceSupabase = createServiceRoleSupabaseClient();
    const todayName = getCurrentDayName();

    const [
      studentsCountResult,
      teachersCountResult,
      attendanceResult,
      todayClassesResult,
      semestersResult,
      timeSlotsResult,
      recentUsersResult,
      recentAttendanceResult,
      recentQrResult,
    ] = await Promise.all([
      serviceSupabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student'),
      serviceSupabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'teacher'),
      serviceSupabase
        .from('attendance_records')
        .select('status, date, time_slot_id, created_at')
        .order('created_at', { ascending: false })
        .limit(1000),
      serviceSupabase
        .from('time_slots')
        .select('id', { count: 'exact', head: true })
        .eq('day', todayName),
      serviceSupabase.from('semesters').select('id, name').order('start_date', { ascending: true }),
      serviceSupabase.from('time_slots').select('id, subjects(id, semester_id)').limit(2000),
      serviceSupabase.from('users').select('name, role, created_at').order('created_at', { ascending: false }).limit(5),
      serviceSupabase.from('attendance_records').select('status, date, created_at').order('created_at', { ascending: false }).limit(5),
      serviceSupabase.from('qr_codes').select('created_at, expires_at, payload').order('created_at', { ascending: false }).limit(5),
    ]);

    const studentsCount = studentsCountResult.count ?? 0;
    const teachersCount = teachersCountResult.count ?? 0;
    const attendanceRows = attendanceResult.data ?? [];
    const todayClasses = todayClassesResult.count ?? 0;
    const semesters = semestersResult.data ?? [];
    const timeSlots = timeSlotsResult.data ?? [];
    
    const avgAttendance = attendanceRows.length
      ? Math.round((attendanceRows.filter((row) => row.status === 'present').length / attendanceRows.length) * 100)
      : 0;

    // Build lookup maps
    const semesterMap = new Map(semesters.map((semester) => [semester.id, semester.name]));
    const semesterStats = new Map<string, { semester: string; classesHeld: number; presentCount: number; subjects: Set<string> }>();
    const semesterByTimeSlot = new Map<string, string>();

    timeSlots.forEach((slot: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
      const subject = Array.isArray(slot.subjects) ? slot.subjects[0] : slot.subjects;
      if (!subject?.semester_id) return;

      semesterByTimeSlot.set(slot.id, subject.semester_id);
      if (!semesterStats.has(subject.semester_id)) {
        semesterStats.set(subject.semester_id, {
          semester: semesterMap.get(subject.semester_id) ?? 'Unknown Semester',
          classesHeld: 0,
          presentCount: 0,
          subjects: new Set<string>(),
        });
      }

      semesterStats.get(subject.semester_id)?.subjects.add(subject.id);
    });

    // Aggregate statistics by semester
    attendanceRows.forEach((row) => {
      const semesterId = row.time_slot_id ? semesterByTimeSlot.get(row.time_slot_id) : undefined;
      if (!semesterId || !semesterStats.has(semesterId)) return;

      const summary = semesterStats.get(semesterId)!;
      summary.classesHeld += 1;
      if (row.status === 'present') {
        summary.presentCount += 1;
      }
    });

    const semesterSummaries = Array.from(semesterStats.values()).map((summary) => {
      const avg = summary.classesHeld ? Math.round((summary.presentCount / summary.classesHeld) * 100) : 0;
      return {
        semester: summary.semester,
        classesHeld: summary.classesHeld,
        avgAttendance: avg,
        subjects: summary.subjects.size,
        status: avg >= 90 ? 'Excellent' : avg >= 75 ? 'Good' : summary.classesHeld ? 'Needs Attention' : 'No data',
      };
    });

    // Format activity feed with localized times
    const activity = [
      ...(recentUsersResult.data ?? []).map((user, index) => ({
        id: `user-${index}`,
        title: `New ${user.role} profile created`,
        description: user.name,
        time: user.created_at,
      })),
      ...(recentAttendanceResult.data ?? []).map((record, index) => ({
        id: `attendance-${index}`,
        title: `Attendance marked as ${record.status}`,
        description: new Date(record.date).toLocaleDateString(),
        time: record.created_at,
      })),
      ...(recentQrResult.data ?? []).map((qr, index) => {
        let title = 'QR session created';
        try {
          const payload = JSON.parse(qr.payload);
          if (payload?.subjectName) {
            title = `QR session created for ${payload.subjectName}`;
          }
        } catch {}

        return {
          id: `qr-${index}`,
          title,
          description: `Expires ${new Date(qr.expires_at).toLocaleString()}`,
          time: qr.created_at,
        };
      }),
    ]
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 10)
      .map((item) => ({
        ...item,
        timeLabel: new Date(item.time).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      }));

    return NextResponse.json({
      summary: {
        totalStudents: studentsCount,
        activeTeachers: teachersCount,
        avgAttendance,
        classesToday: todayClasses,
      },
      semesterSummaries,
      activity,
    });
  } catch (error) {
    console.error('[reportsApi] Error generating report:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load reports.' },
      { status: 500 }
    );
  }
}
