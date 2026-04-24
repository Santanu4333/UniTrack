'use client';

import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { supabase } from '@/lib/supabaseClient';
import { fetchSemesters, type Semester } from '@/services/academicService';

interface SubjectInfo {
  id: string;
  name: string;
  code: string;
  semester_id: string;
}

interface SectionInfo {
  id: string;
  name: string;
  semester_id: string;
  capacity: number;
}

interface TimeSlotRow {
  id: string;
  day: string;
  start_time: string;
  end_time: string;
  subject_id: string;
  section_id: string;
  subjects: SubjectInfo | SubjectInfo[] | null;
  sections: SectionInfo | SectionInfo[] | null;
}

interface QrSession {
  id: string;
  created_at: string;
  expires_at: string;
  subjectName: string;
  sectionName: string;
}

const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function readRelation<T>(value: T | T[] | null | undefined) {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

function downloadScheduleCsv(rows: TimeSlotRow[]) {
  const header = 'day,start_time,end_time,subject,subject_code,section\n';
  const body = rows
    .map((row) => {
      const subject = readRelation(row.subjects);
      const section = readRelation(row.sections);
      return [row.day, row.start_time, row.end_time, subject?.name ?? '', subject?.code ?? '', section?.name ?? ''].join(',');
    })
    .join('\n');

  const blob = new Blob([`${header}${body}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'teacher-schedule.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export default function TeacherSchedule() {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [schedule, setSchedule] = useState<TimeSlotRow[]>([]);
  const [qrSessions, setQrSessions] = useState<QrSession[]>([]);
  const [selectedSemester, setSelectedSemester] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) {
          throw new Error('Please log in as a teacher to view your schedule.');
        }

        const [semesterData, scheduleResult, qrResult] = await Promise.all([
          fetchSemesters(),
          supabase
            .from('time_slots')
            .select('id, day, start_time, end_time, subject_id, section_id, subjects(id, name, code, semester_id), sections(id, name, semester_id, capacity)')
            .eq('teacher_id', session.user.id),
          supabase.from('qr_codes').select('id, created_at, expires_at, payload').eq('teacher_id', session.user.id).order('created_at', { ascending: false }).limit(5),
        ]);

        if (scheduleResult.error) {
          throw new Error(scheduleResult.error.message);
        }

        if (qrResult.error) {
          throw new Error(qrResult.error.message);
        }

        setSemesters(semesterData);
        setSchedule((scheduleResult.data ?? []) as TimeSlotRow[]);
        setQrSessions(
          (qrResult.data ?? []).map((item) => {
            let subjectName = 'Live session';
            let sectionName = 'Section';
            try {
              const payload = JSON.parse(item.payload);
              subjectName = payload.subjectName ?? subjectName;
              sectionName = payload.sectionName ?? sectionName;
            } catch {}

            return {
              id: item.id,
              created_at: item.created_at,
              expires_at: item.expires_at,
              subjectName,
              sectionName,
            };
          })
        );
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Failed to load your schedule.');
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  const subjects = useMemo(() => {
    const map = new Map<string, SubjectInfo>();
    schedule.forEach((row) => {
      const subject = readRelation(row.subjects);
      if (subject) {
        map.set(subject.id, subject);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [schedule]);

  const sections = useMemo(() => {
    const map = new Map<string, SectionInfo>();
    schedule.forEach((row) => {
      const section = readRelation(row.sections);
      if (section) {
        map.set(section.id, section);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [schedule]);

  const filteredSchedule = useMemo(
    () =>
      schedule
        .filter((row) => {
          const subject = readRelation(row.subjects);
          const section = readRelation(row.sections);

          return (
            (!selectedSemester || subject?.semester_id === selectedSemester || section?.semester_id === selectedSemester) &&
            (!selectedSection || row.section_id === selectedSection) &&
            (!selectedSubject || row.subject_id === selectedSubject)
          );
        })
        .sort((a, b) => {
          const dayComparison = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
          return dayComparison !== 0 ? dayComparison : a.start_time.localeCompare(b.start_time);
        }),
    [schedule, selectedSemester, selectedSection, selectedSubject]
  );

  const groupedSchedule = useMemo(
    () =>
      dayOrder
        .map((day) => ({
          day,
          classes: filteredSchedule.filter((row) => row.day === day),
        }))
        .filter((item) => item.classes.length > 0),
    [filteredSchedule]
  );

  const upcomingClasses = filteredSchedule.slice(0, 4);

  return (
    <DashboardLayout userType="teacher">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">Class Schedule</h1>
          <p className="mt-1 text-sm text-gray-500">Your live timetable from Supabase time slots.</p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6 space-y-6">
          {message && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              {message}
            </div>
          )}

          <div className="rounded-lg bg-white p-6 shadow">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Schedule Filters</h2>
              <button
                onClick={() => setShowFilters((current) => !current)}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>

            {showFilters && (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-4">
                <select
                  value={selectedSemester}
                  onChange={(event) => setSelectedSemester(event.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-black bg-white"
                >
                  <option value="">All semesters</option>
                  {semesters.map((semester) => (
                    <option key={semester.id} value={semester.id}>
                      {semester.name}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedSection}
                  onChange={(event) => setSelectedSection(event.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-black bg-white"
                >
                  <option value="">All sections</option>
                  {sections.map((section) => (
                    <option key={section.id} value={section.id}>
                      {section.name}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedSubject}
                  onChange={(event) => setSelectedSubject(event.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-black bg-white"
                >
                  <option value="">All subjects</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name} ({subject.code})
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    setSelectedSemester('');
                    setSelectedSection('');
                    setSelectedSubject('');
                  }}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Reset Filters
                </button>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => window.print()}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Print Schedule
              </button>
              <button
                onClick={() => downloadScheduleCsv(filteredSchedule)}
                className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Export CSV
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-white shadow overflow-hidden">
            <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
              <h3 className="text-lg font-medium text-gray-900">Weekly Schedule</h3>
              <p className="mt-1 text-sm text-gray-500">Classes assigned to your teacher account.</p>
            </div>

            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-6 text-sm text-gray-500">Loading schedule...</div>
              ) : groupedSchedule.length ? (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Day</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Subject</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Section</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {groupedSchedule.flatMap((group) =>
                      group.classes.map((row) => {
                        const subject = readRelation(row.subjects);
                        const section = readRelation(row.sections);
                        return (
                          <tr key={row.id}>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{group.day}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{row.start_time} - {row.end_time}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {subject?.name ?? 'Unknown'} <span className="text-xs text-gray-500">({subject?.code ?? 'N/A'})</span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">{section?.name ?? 'Unknown'}</td>
                            <td className="px-6 py-4 text-sm">
                              <a href="/teacher/qr-generator" className="text-blue-600 hover:text-blue-800">Open QR Generator</a>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              ) : (
                <div className="p-6 text-sm text-gray-500">No time slots match your current filters.</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg bg-white p-6 shadow">
              <h3 className="text-lg font-medium text-gray-900">Upcoming Classes</h3>
              <div className="mt-4 space-y-3">
                {upcomingClasses.length ? (
                  upcomingClasses.map((row) => {
                    const subject = readRelation(row.subjects);
                    const section = readRelation(row.sections);
                    return (
                      <div key={row.id} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                        <div className="text-sm font-medium text-gray-900">{subject?.name ?? 'Unknown'} ({subject?.code ?? 'N/A'})</div>
                        <div className="mt-1 text-xs text-gray-500">{row.day}, {row.start_time} - {row.end_time}</div>
                        <div className="mt-1 text-xs text-gray-500">Section: {section?.name ?? 'Unknown'}</div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-sm text-gray-500">No upcoming classes found for the selected filters.</div>
                )}
              </div>
            </div>

            <div className="rounded-lg bg-white p-6 shadow">
              <h3 className="text-lg font-medium text-gray-900">Recent QR Sessions</h3>
              <div className="mt-4 space-y-3">
                {qrSessions.length ? (
                  qrSessions.map((session) => (
                    <div key={session.id} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                      <div className="text-sm font-medium text-gray-900">{session.subjectName}</div>
                      <div className="mt-1 text-xs text-gray-500">Section: {session.sectionName}</div>
                      <div className="mt-1 text-xs text-gray-500">Generated: {new Date(session.created_at).toLocaleString()}</div>
                      <div className="mt-1 text-xs text-gray-500">Expires: {new Date(session.expires_at).toLocaleString()}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">QR sessions will appear here after you generate attendance codes.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
