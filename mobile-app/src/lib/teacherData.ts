import { supabase } from './supabase';

interface TeacherQrPayload {
  subjectId: string;
  subjectName: string;
  sectionId: string;
  sectionName: string;
  semesterId: string;
  teacherId: string;
  sessionId: string;
  timeSlotId?: string;
  timestamp: string;
  expiresAt: string;
  customMessage: string;
}

function readRelation<T>(input: T | T[] | null | undefined) {
  return Array.isArray(input) ? input[0] ?? null : input ?? null;
}

export interface TeacherDashboardData {
  summary: {
    totalStudents: number;
    presentToday: number;
    lateArrivals: number;
    attendanceRate: number;
  };
  recentAttendance: {
    id: string;
    studentName: string;
    studentId: string;
    subject: string;
    section: string;
    date: string;
    time: string;
    status: 'present' | 'absent' | 'late';
  }[];
}

export interface TeacherSelectOption {
  id: string;
  name: string;
  code?: string;
}

export interface TeacherQrSessionData {
  semesters: TeacherSelectOption[];
  subjects: TeacherSelectOption[];
  sections: TeacherSelectOption[];
}

export interface LiveAttendanceRecord {
  id: string;
  studentName: string;
  studentIdentifier: string;
  status: 'present' | 'absent' | 'late';
  recordedAt: string;
}

export interface TeacherScheduleItem {
  id: string;
  day: string;
  time: string;
  subject: string;
  code: string;
  section: string;
}

export interface TeacherReportItem {
  id: string;
  className: string;
  subject: string;
  section: string;
  students: number;
  avgAttendance: number;
  sessionsHeld: number;
  latestSession: string | null;
}

export interface TeacherReportsData {
  reports: TeacherReportItem[];
  trendData: Array<{ label: string; value: number }>;
  summary: { avg: number; sessions: number };
}

export async function getTeacherDashboardData(teacherId: string): Promise<TeacherDashboardData> {
  const { data: qrCodes, error: qrError } = await supabase
    .from('qr_codes')
    .select('id, payload')
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false })
    .limit(200);

  if (qrError) {
    throw new Error(qrError.message);
  }

  const qrCodeIds = (qrCodes ?? []).map((item) => item.id);
  if (qrCodeIds.length === 0) {
    return {
      summary: {
        totalStudents: 0,
        presentToday: 0,
        lateArrivals: 0,
        attendanceRate: 0,
      },
      recentAttendance: [],
    };
  }

  const { data: records, error: recordsError } = await supabase
    .from('attendance_records')
    .select('id, student_id, date, status, qr_code_id, created_at')
    .in('qr_code_id', qrCodeIds)
    .order('created_at', { ascending: false })
    .limit(100);

  if (recordsError) {
    throw new Error(recordsError.message);
  }

  const studentIds = Array.from(new Set((records ?? []).map((record) => record.student_id)));
  const { data: students, error: studentsError } = studentIds.length
    ? await supabase.from('users').select('id, name, student_id').in('id', studentIds)
    : { data: [], error: null };

  if (studentsError) {
    throw new Error(studentsError.message);
  }

  const studentLookup = new Map((students ?? []).map((student) => [student.id, student]));
  const qrLookup = new Map((qrCodes ?? []).map((qr) => [qr.id, qr.payload]));

  const today = new Date().toISOString().split('T')[0];
  const uniqueStudents = new Set<string>();
  let presentToday = 0;
  let lateArrivals = 0;

  const recentAttendance = (records ?? []).map((record) => {
    uniqueStudents.add(record.student_id);
    if (record.date === today && record.status === 'present') {
      presentToday += 1;
    }
    if (record.status === 'late') {
      lateArrivals += 1;
    }

    let subject = 'Class Session';
    let section = 'Assigned Section';

    try {
      const payload = qrLookup.get(record.qr_code_id);
      if (payload) {
        const parsed = JSON.parse(payload);
        subject = parsed.subjectName ?? parsed.subjectId ?? subject;
        section = parsed.sectionName ?? parsed.sectionId ?? section;
      }
    } catch {
      // Ignore bad payloads.
    }

    const student = studentLookup.get(record.student_id);

    return {
      id: record.id,
      studentName: student?.name ?? 'Unknown Student',
      studentId: student?.student_id ?? record.student_id,
      subject,
      section,
      date: record.date,
      time: new Date(record.created_at).toLocaleTimeString(),
      status: record.status,
    };
  });

  const attendanceRate = records?.length
    ? Math.round((records.filter((record) => record.status === 'present' || record.status === 'late').length / records.length) * 100)
    : 0;

  return {
    summary: {
      totalStudents: uniqueStudents.size,
      presentToday,
      lateArrivals,
      attendanceRate,
    },
    recentAttendance: recentAttendance.slice(0, 10),
  };
}

export async function getTeacherQrSessionData(semesterId?: string): Promise<TeacherQrSessionData> {
  const { data: semesters, error: semestersError } = await supabase
    .from('semesters')
    .select('id, name')
    .order('start_date', { ascending: true });

  if (semestersError) {
    throw new Error(semestersError.message);
  }

  if (!semesterId) {
    return {
      semesters: (semesters ?? []).map((semester) => ({ id: semester.id, name: semester.name })),
      subjects: [],
      sections: [],
    };
  }

  const [{ data: subjects, error: subjectsError }, { data: sections, error: sectionsError }] = await Promise.all([
    supabase.from('subjects').select('id, name, code').eq('semester_id', semesterId).order('name', { ascending: true }),
    supabase.from('sections').select('id, name').eq('semester_id', semesterId).order('name', { ascending: true }),
  ]);

  if (subjectsError) {
    throw new Error(subjectsError.message);
  }

  if (sectionsError) {
    throw new Error(sectionsError.message);
  }

  return {
    semesters: (semesters ?? []).map((semester) => ({ id: semester.id, name: semester.name })),
    subjects: (subjects ?? []).map((subject) => ({ id: subject.id, name: subject.name, code: subject.code })),
    sections: (sections ?? []).map((section) => ({ id: section.id, name: section.name })),
  };
}

export async function createTeacherQrCode(input: {
  teacherId: string;
  semesterId: string;
  subject: TeacherSelectOption;
  section: TeacherSelectOption;
  customMessage: string;
}) {
  const { data: timeSlots, error: timeSlotError } = await supabase
    .from('time_slots')
    .select('id, day, start_time')
    .eq('teacher_id', input.teacherId)
    .eq('subject_id', input.subject.id)
    .eq('section_id', input.section.id)
    .order('day', { ascending: true })
    .order('start_time', { ascending: true })
    .limit(1);

  if (timeSlotError) {
    throw new Error(`Unable to prepare the QR session: ${timeSlotError.message}`);
  }

  const timeSlotId = timeSlots?.[0]?.id;
  if (!timeSlotId) {
    throw new Error('No class schedule was found for this subject and section. Please create the time slot first.');
  }

  const sessionId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  const payload: TeacherQrPayload = {
    subjectId: input.subject.id,
    subjectName: input.subject.name,
    sectionId: input.section.id,
    sectionName: input.section.name,
    semesterId: input.semesterId,
    teacherId: input.teacherId,
    sessionId,
    timeSlotId,
    timestamp: new Date().toISOString(),
    expiresAt,
    customMessage: input.customMessage.trim() || 'Mark your attendance',
  };

  const { error } = await supabase.from('qr_codes').insert([
    {
      id: sessionId,
      time_slot_id: timeSlotId,
      teacher_id: input.teacherId,
      payload: JSON.stringify(payload),
      expires_at: expiresAt,
    },
  ]);

  if (error) {
    throw new Error(`Unable to create QR code: ${error.message}`);
  }

  return {
    qrId: sessionId,
    qrData: JSON.stringify(payload),
    expiresAt,
  };
}

export async function getLiveAttendanceForQr(qrCodeId: string): Promise<LiveAttendanceRecord[]> {
  const { data, error } = await supabase
    .from('attendance_records')
    .select('id, status, created_at, student_id')
    .eq('qr_code_id', qrCodeId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  if (!data?.length) {
    return [];
  }

  const studentIds = Array.from(new Set(data.map((record) => record.student_id)));
  const { data: users } = await supabase.from('users').select('id, name, student_id').in('id', studentIds);
  const userLookup = new Map((users ?? []).map((student) => [student.id, student]));

  return data.map((record) => ({
    id: record.id,
    studentName: userLookup.get(record.student_id)?.name ?? 'Student',
    studentIdentifier: userLookup.get(record.student_id)?.student_id ?? record.student_id,
    status: record.status,
    recordedAt: new Date(record.created_at).toLocaleTimeString(),
  }));
}

export async function getTeacherSchedule(teacherId: string): Promise<TeacherScheduleItem[]> {
  const { data, error } = await supabase
    .from('time_slots')
    .select('id, day, start_time, end_time, subjects(name, code), sections(name)')
    .eq('teacher_id', teacherId);

  if (error) {
    throw new Error(error.message);
  }

  const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (data ?? [])
    .map((slot) => {
      const subject = readRelation(slot.subjects);
      const section = readRelation(slot.sections);
      return {
        id: slot.id,
        day: slot.day,
        time: `${slot.start_time} - ${slot.end_time}`,
        subject: subject?.name ?? 'Scheduled Class',
        code: subject?.code ?? 'N/A',
        section: section?.name ?? 'Assigned Section',
      };
    })
    .sort((a, b) => {
      const dayCompare = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
      return dayCompare !== 0 ? dayCompare : a.time.localeCompare(b.time);
    });
}

export async function getTeacherReports(teacherId: string): Promise<TeacherReportsData> {
  const { data, error } = await supabase
    .from('time_slots')
    .select('id, day, start_time, end_time, subjects(id, name, code), sections(id, name), attendance_records(status, date)')
    .eq('teacher_id', teacherId);

  if (error) {
    throw new Error(error.message);
  }

  const rows = data ?? [];
  const reports = rows.map((row) => {
    const subject = readRelation(row.subjects);
    const section = readRelation(row.sections);
    const attendance = row.attendance_records ?? [];
    const sessionsHeld = attendance.length;
    const presentCount = attendance.filter((record) => record.status === 'present').length;
    const avgAttendance = sessionsHeld ? Math.round((presentCount / sessionsHeld) * 100) : 0;
    const uniqueDates = new Set(attendance.map((record) => record.date));
    const latestSession = attendance.length
      ? [...attendance].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date
      : null;

    return {
      id: row.id,
      className: `${subject?.name ?? 'Unknown Subject'} - ${section?.name ?? 'Unknown Section'}`,
      subject: subject?.name ?? 'Unknown Subject',
      section: section?.name ?? 'Unknown Section',
      students: uniqueDates.size ? Math.round(attendance.length / uniqueDates.size) : 0,
      avgAttendance,
      sessionsHeld,
      latestSession,
    };
  });

  const attendanceByDate = new Map<string, { total: number; present: number }>();
  rows.forEach((row) => {
    (row.attendance_records ?? []).forEach((record) => {
      const current = attendanceByDate.get(record.date) ?? { total: 0, present: 0 };
      current.total += 1;
      if (record.status === 'present') {
        current.present += 1;
      }
      attendanceByDate.set(record.date, current);
    });
  });

  const trendData = Array.from(attendanceByDate.entries())
    .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
    .slice(-7)
    .map(([date, counts]) => ({
      label: new Date(date).toLocaleDateString(),
      value: counts.total ? Math.round((counts.present / counts.total) * 100) : 0,
    }));

  const summary = reports.length
    ? {
        avg: Math.round(reports.reduce((total, report) => total + report.avgAttendance, 0) / reports.length),
        sessions: reports.reduce((total, report) => total + report.sessionsHeld, 0),
      }
    : { avg: 0, sessions: 0 };

  return { reports, trendData, summary };
}
