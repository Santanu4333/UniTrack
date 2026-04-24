import { supabase } from './supabase';

interface AttendanceRecordRow {
  status: 'present' | 'absent' | 'late';
  created_at: string;
  time_slot_id: string | null;
}

interface TimeSlotRow {
  id: string;
  day: string;
  start_time: string;
  end_time: string;
  subject_id?: string;
  subjects: { id?: string; name: string; code: string } | { id?: string; name: string; code: string }[] | null;
  sections?: { name: string } | { name: string }[] | null;
}

interface StudentProfileRow {
  student_id: string | null;
  semester: string | null;
  section: string | null;
  programme: string | null;
  created_at?: string | null;
}

interface QrPayload {
  subjectId?: string;
  subjectName?: string;
  sectionId?: string;
  sectionName?: string;
  semesterId?: string;
  teacherId?: string;
  sessionId?: string;
  timestamp?: string;
  expiresAt?: string;
  customMessage?: string;
}

export interface StudentDashboardData {
  studentInfo: {
    studentId: string;
    semester: string;
    section: string;
    programme: string;
    enrollmentDate: string;
  };
  attendanceStats: {
    name: string;
    value: string;
    change: string;
  }[];
  overallAttendance: number;
  upcomingClasses: {
    id: string;
    subject: string;
    time: string;
    room: string;
    section: string;
  }[];
  subjectAttendance: {
    subject: string;
    code: string;
    classesHeld: number;
    attended: number;
    percentage: number;
  }[];
}

export interface StudentScheduleItem {
  id: string;
  day: string;
  time: string;
  subject: string;
  code: string;
  room: string;
  section: string;
}

export interface StudentAttendanceRecordItem {
  id: string;
  subject: string;
  date: string;
  time: string;
  status: 'present' | 'absent' | 'late';
  onTime: boolean;
}

export interface StudentRecordsData {
  overallStats: {
    overallPercentage: number;
    classesAttended: number;
    currentStreak: number;
    subjectsCount: number;
  };
  summaries: {
    subject: string;
    code: string;
    classesHeld: number;
    attended: number;
    percentage: number;
  }[];
}

function readRelation<T>(value: T | T[] | null | undefined) {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

function parseQrPayload(payload: string): QrPayload | null {
  try {
    return JSON.parse(payload) as QrPayload;
  } catch {
    return null;
  }
}

const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

async function getStudentProfile(studentId: string) {
  const { data: profile, error } = await supabase
    .from('users')
    .select('student_id, semester, section, programme, created_at')
    .eq('id', studentId)
    .single<StudentProfileRow>();

  if (error || !profile) {
    throw new Error('Unable to load your student profile.');
  }

  return profile;
}

export async function getStudentDashboardData(studentId: string): Promise<StudentDashboardData> {
  const [{ data: profile, error: profileError }, { data: attendanceData, error: attendanceError }] = await Promise.all([
    supabase.from('users').select('student_id, semester, section, programme, created_at').eq('id', studentId).single(),
    supabase
      .from('attendance_records')
      .select('status, created_at, time_slot_id')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })
      .limit(200),
  ]);

  if (profileError || !profile) {
    throw new Error('Unable to load your student profile.');
  }

  if (attendanceError) {
    throw new Error(attendanceError.message);
  }

  const records = (attendanceData ?? []) as AttendanceRecordRow[];
  const presentCount = records.filter((record) => record.status === 'present').length;
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();

  const currentMonthRecords = records.filter((record) => record.created_at >= currentMonthStart);
  const lastMonthRecords = records.filter(
    (record) => record.created_at >= lastMonthStart && record.created_at < currentMonthStart
  );

  const currentMonthPresent = currentMonthRecords.filter((record) => record.status === 'present').length;
  const lastMonthPresent = lastMonthRecords.filter((record) => record.status === 'present').length;

  const currentMonthPercentage =
    currentMonthRecords.length > 0 ? Math.round((currentMonthPresent / currentMonthRecords.length) * 100) : 0;
  const lastMonthPercentage =
    lastMonthRecords.length > 0 ? Math.round((lastMonthPresent / lastMonthRecords.length) * 100) : 0;
  const overallPercentage = records.length > 0 ? Math.round((presentCount / records.length) * 100) : 0;

  const uniqueTimeSlotIds = Array.from(
    new Set(records.map((record) => record.time_slot_id).filter((value): value is string => Boolean(value)))
  );

  let subjectAttendance: StudentDashboardData['subjectAttendance'] = [];
  let upcomingClasses: StudentDashboardData['upcomingClasses'] = [];

  if (uniqueTimeSlotIds.length > 0) {
    const { data: timeSlots, error: timeSlotsError } = await supabase
      .from('time_slots')
      .select('id, day, start_time, end_time, subject_id, subjects(id, name, code), sections(name)')
      .in('id', uniqueTimeSlotIds);

    if (timeSlotsError) {
      throw new Error(timeSlotsError.message);
    }

    const typedSlots = (timeSlots ?? []) as TimeSlotRow[];
    const slotLookup = new Map(typedSlots.map((slot) => [slot.id, slot]));
    const attendanceBySlot = new Map<string, { attended: number; classesHeld: number }>();

    records.forEach((record) => {
      if (!record.time_slot_id) {
        return;
      }

      const current = attendanceBySlot.get(record.time_slot_id) ?? { attended: 0, classesHeld: 0 };
      current.classesHeld += 1;
      if (record.status === 'present') {
        current.attended += 1;
      }
      attendanceBySlot.set(record.time_slot_id, current);
    });

    subjectAttendance = uniqueTimeSlotIds
      .map((slotId) => {
        const slot = slotLookup.get(slotId);
        const subject = readRelation(slot?.subjects);
        const counts = attendanceBySlot.get(slotId) ?? { attended: 0, classesHeld: 0 };

        return {
          subject: subject?.name ?? 'Class Session',
          code: subject?.code ?? 'N/A',
          classesHeld: counts.classesHeld,
          attended: counts.attended,
          percentage: counts.classesHeld > 0 ? Math.round((counts.attended / counts.classesHeld) * 100) : 0,
        };
      })
      .sort((a, b) => a.subject.localeCompare(b.subject));

    upcomingClasses = [...typedSlots]
      .sort((a, b) => {
        const dayCompare = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
        return dayCompare !== 0 ? dayCompare : a.start_time.localeCompare(b.start_time);
      })
      .slice(0, 4)
      .map((slot) => ({
        id: slot.id,
        subject: readRelation(slot.subjects)?.name ?? 'Scheduled Class',
        time: `${slot.day}, ${slot.start_time} - ${slot.end_time}`,
        room: 'Assigned Room',
        section: readRelation(slot.sections)?.name ?? profile.section ?? 'N/A',
      }));
  }

  return {
    studentInfo: {
      studentId: profile.student_id ?? 'Not set',
      semester: profile.semester ? `Semester ${profile.semester}` : 'Not set',
      section: profile.section ?? 'Not set',
      programme: profile.programme ?? 'Not set',
      enrollmentDate: profile.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Not set',
    },
    attendanceStats: [
      { name: 'This Month', value: `${currentMonthPercentage}%`, change: `${currentMonthPercentage - lastMonthPercentage}%` },
      { name: 'Last Month', value: `${lastMonthPercentage}%`, change: '' },
      { name: 'Overall', value: `${overallPercentage}%`, change: '' },
    ],
    overallAttendance: overallPercentage,
    upcomingClasses,
    subjectAttendance,
  };
}

export async function getStudentSchedule(studentId: string): Promise<{ profile: StudentDashboardData['studentInfo']; classes: StudentScheduleItem[] }> {
  const profile = await getStudentProfile(studentId);

  const { data: timeSlots, error } = await supabase
    .from('time_slots')
    .select('id, day, start_time, end_time, subjects(name, code), sections(name)')
    .order('day', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const classes = ((timeSlots ?? []) as TimeSlotRow[])
    .filter((slot) => {
      const section = readRelation(slot.sections);
      return !profile.section || section?.name === profile.section;
    })
    .map((slot) => {
      const subject = readRelation(slot.subjects);
      const section = readRelation(slot.sections);
      return {
        id: slot.id,
        day: slot.day,
        time: `${slot.start_time} - ${slot.end_time}`,
        subject: subject?.name ?? 'Scheduled Class',
        code: subject?.code ?? 'N/A',
        section: section?.name ?? profile.section ?? 'N/A',
        room: 'Assigned Room',
      };
    })
    .sort((a, b) => {
      const dayCompare = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
      return dayCompare !== 0 ? dayCompare : a.time.localeCompare(b.time);
    });

  return {
    profile: {
      studentId: profile.student_id ?? 'Not set',
      semester: profile.semester ? `Semester ${profile.semester}` : 'Not set',
      section: profile.section ?? 'Not set',
      programme: profile.programme ?? 'Not set',
      enrollmentDate: profile.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Not set',
    },
    classes,
  };
}

export async function getStudentRecords(studentId: string): Promise<StudentRecordsData> {
  const { data: records, error } = await supabase
    .from('attendance_records')
    .select('status, created_at, time_slot_id')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });

  if (error || !records) {
    throw new Error(error?.message ?? 'Unable to load attendance records.');
  }

  const attendanceRows = records as AttendanceRecordRow[];
  const timeSlotIds = Array.from(
    new Set(attendanceRows.map((record) => record.time_slot_id).filter((value): value is string => Boolean(value)))
  );

  const { data: timeSlots } = timeSlotIds.length
    ? await supabase.from('time_slots').select('id, subject_id').in('id', timeSlotIds)
    : { data: [] };

  const subjectIds = Array.from(new Set((timeSlots ?? []).map((slot) => slot.subject_id).filter(Boolean)));
  const { data: subjects } = subjectIds.length
    ? await supabase.from('subjects').select('id, name, code').in('id', subjectIds)
    : { data: [] };

  const slotLookup = new Map((timeSlots ?? []).map((slot) => [slot.id, slot.subject_id]));
  const subjectLookup = new Map((subjects ?? []).map((subject) => [subject.id, subject]));
  const grouped = new Map<
    string,
    { subject: string; code: string; classesHeld: number; attended: number; percentage: number }
  >();

  attendanceRows.forEach((record) => {
    const subjectId = record.time_slot_id ? slotLookup.get(record.time_slot_id) : null;
    const subject = subjectId ? subjectLookup.get(subjectId) : null;
    const key = subject?.id ?? 'unknown';
    const existing = grouped.get(key) ?? {
      subject: subject?.name ?? 'Unassigned Class',
      code: subject?.code ?? 'N/A',
      classesHeld: 0,
      attended: 0,
      percentage: 0,
    };

    existing.classesHeld += 1;
    if (record.status === 'present') {
      existing.attended += 1;
    }

    existing.percentage = Math.round((existing.attended / existing.classesHeld) * 100);
    grouped.set(key, existing);
  });

  const summaries = Array.from(grouped.values()).sort((a, b) => a.subject.localeCompare(b.subject));
  const totalClasses = summaries.reduce((sum, item) => sum + item.classesHeld, 0);
  const totalAttended = summaries.reduce((sum, item) => sum + item.attended, 0);

  let streak = 0;
  for (const record of attendanceRows) {
    if (record.status === 'present') {
      streak += 1;
    } else {
      break;
    }
  }

  return {
    overallStats: {
      overallPercentage: totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 0,
      classesAttended: totalAttended,
      currentStreak: streak,
      subjectsCount: summaries.length,
    },
    summaries,
  };
}

export async function getRecentStudentAttendance(studentId: string): Promise<StudentAttendanceRecordItem[]> {
  const { data, error } = await supabase
    .from('attendance_records')
    .select('id, date, status, created_at, qr_code_id')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) {
    throw new Error(error.message);
  }

  if (!data?.length) {
    return [];
  }

  const qrCodeIds = Array.from(new Set(data.map((record) => record.qr_code_id).filter(Boolean)));
  const { data: qrCodes } = qrCodeIds.length
    ? await supabase.from('qr_codes').select('id, payload').in('id', qrCodeIds)
    : { data: [] };

  const qrLookup = new Map<string, QrPayload>();
  (qrCodes ?? []).forEach((qrCode) => {
    const parsed = parseQrPayload(qrCode.payload);
    if (parsed) {
      qrLookup.set(qrCode.id, parsed);
    }
  });

  return data.map((record) => {
    const payload = qrLookup.get(record.qr_code_id);
    return {
      id: record.id,
      subject: payload?.subjectName ?? payload?.subjectId ?? 'Class Session',
      date: new Date(record.date).toLocaleDateString(),
      time: new Date(record.created_at).toLocaleTimeString(),
      status: record.status,
      onTime: record.status !== 'late',
    };
  });
}

export async function markAttendanceFromQr(studentId: string, rawPayload: string) {
  const payload = parseQrPayload(rawPayload);
  if (!payload?.sessionId || !payload.expiresAt) {
    throw new Error('Invalid QR code format. Please scan a valid attendance QR code.');
  }

  const expiresAt = new Date(payload.expiresAt);
  if (Number.isNaN(expiresAt.getTime()) || new Date() > expiresAt) {
    throw new Error('This QR code has expired. Please ask your teacher to generate a new one.');
  }

  const { data: qrCode, error: qrError } = await supabase
    .from('qr_codes')
    .select('id, time_slot_id')
    .eq('id', payload.sessionId)
    .single();

  if (qrError || !qrCode) {
    throw new Error('This QR session was not found. Please rescan the latest code from your teacher.');
  }

  const { data: existingRecord } = await supabase
    .from('attendance_records')
    .select('id')
    .eq('student_id', studentId)
    .eq('qr_code_id', qrCode.id)
    .maybeSingle();

  if (existingRecord) {
    throw new Error('Attendance has already been recorded for this QR session.');
  }

  const attendanceDate = new Date().toISOString().split('T')[0];
  const { error: insertError } = await supabase.from('attendance_records').insert([
    {
      student_id: studentId,
      time_slot_id: qrCode.time_slot_id ?? null,
      date: attendanceDate,
      status: 'present',
      qr_code_id: qrCode.id,
    },
  ]);

  if (insertError) {
    throw new Error(`Unable to save attendance: ${insertError.message}`);
  }

  const subjectLabel = payload.subjectName ?? payload.subjectId ?? 'Class Session';
  return {
    message: `Attendance marked successfully for ${subjectLabel} at ${new Date().toLocaleTimeString()}.`,
  };
}
