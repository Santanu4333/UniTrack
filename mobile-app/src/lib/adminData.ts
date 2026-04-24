import { supabase } from './supabase';

export interface AdminDashboardData {
  summary: {
    totalStudents: number;
    activeTeachers: number;
    avgAttendance: number;
    classesToday: number;
  };
  activity: {
    id: string;
    title: string;
    description: string;
    timeLabel: string;
  }[];
}

const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const [
    studentsCountResult,
    teachersCountResult,
    attendanceResult,
    todayClassesResult,
    recentUsersResult,
    recentAttendanceResult,
    recentQrResult,
  ] = await Promise.all([
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'teacher'),
    supabase.from('attendance_records').select('status, date, created_at').order('created_at', { ascending: false }).limit(500),
    supabase.from('time_slots').select('id', { count: 'exact', head: true }).eq('day', weekdayNames[new Date().getDay()]),
    supabase.from('users').select('name, role, created_at').order('created_at', { ascending: false }).limit(5),
    supabase.from('attendance_records').select('status, date, created_at').order('created_at', { ascending: false }).limit(5),
    supabase.from('qr_codes').select('created_at, expires_at, payload').order('created_at', { ascending: false }).limit(5),
  ]);

  if (studentsCountResult.error) throw new Error(studentsCountResult.error.message);
  if (teachersCountResult.error) throw new Error(teachersCountResult.error.message);
  if (attendanceResult.error) throw new Error(attendanceResult.error.message);
  if (todayClassesResult.error) throw new Error(todayClassesResult.error.message);
  if (recentUsersResult.error) throw new Error(recentUsersResult.error.message);
  if (recentAttendanceResult.error) throw new Error(recentAttendanceResult.error.message);
  if (recentQrResult.error) throw new Error(recentQrResult.error.message);

  const attendanceRows = attendanceResult.data ?? [];
  const avgAttendance = attendanceRows.length
    ? Math.round((attendanceRows.filter((row) => row.status === 'present').length / attendanceRows.length) * 100)
    : 0;

  const activity = [
    ...(recentUsersResult.data ?? []).map((user, index) => ({
      id: `user-${index}`,
      title: `New ${user.role} profile created`,
      description: user.name ?? 'Unnamed user',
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
      } catch {
        // Ignore malformed payloads.
      }

      return {
        id: `qr-${index}`,
        title,
        description: `Expires ${new Date(qr.expires_at).toLocaleString()}`,
        time: qr.created_at,
      };
    }),
  ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 8)
    .map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      timeLabel: new Date(item.time).toLocaleString(),
    }));

  return {
    summary: {
      totalStudents: studentsCountResult.count ?? 0,
      activeTeachers: teachersCountResult.count ?? 0,
      avgAttendance,
      classesToday: todayClassesResult.count ?? 0,
    },
    activity,
  };
}
