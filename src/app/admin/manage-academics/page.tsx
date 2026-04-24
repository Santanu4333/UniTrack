'use client';

import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

interface Semester {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
}

interface Section {
  id: string;
  name: string;
  semester_id: string;
  capacity: number;
  created_at: string;
  semesters?: { name: string } | { name: string }[] | null;
}

interface Subject {
  id: string;
  name: string;
  code: string;
  semester_id: string;
  credits: number;
  created_at: string;
  semesters?: { name: string } | { name: string }[] | null;
}

type EntityType = 'semester' | 'section' | 'subject';

const initialSemesterForm = { name: '', start_date: '', end_date: '', is_active: true };
const initialSectionForm = { name: '', semester_id: '', capacity: '60' };
const initialSubjectForm = { name: '', code: '', semester_id: '', credits: '4' };

function getSemesterName(value: { name: string } | { name: string }[] | null | undefined) {
  return Array.isArray(value) ? value[0]?.name ?? 'Unknown Semester' : value?.name ?? 'Unknown Semester';
}

export default function ManageAcademics() {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [semesterForm, setSemesterForm] = useState(initialSemesterForm);
  const [sectionForm, setSectionForm] = useState(initialSectionForm);
  const [subjectForm, setSubjectForm] = useState(initialSubjectForm);
  const [editing, setEditing] = useState<{ entity: EntityType; id: string } | null>(null);

  const activeSemesterCount = useMemo(() => semesters.filter((semester) => semester.is_active).length, [semesters]);

  const loadAcademics = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/academics', { credentials: 'include' });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to load academic records.');
      }

      setSemesters(result.semesters ?? []);
      setSections(result.sections ?? []);
      setSubjects(result.subjects ?? []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to load academic records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAcademics();
  }, []);

  const submitEntity = async (entity: EntityType, payload: Record<string, unknown>) => {
    const isEditing = editing?.entity === entity;

    const response = await fetch('/api/admin/academics', {
      method: isEditing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(isEditing ? { ...payload, entity, id: editing.id } : { ...payload, entity }),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || `Failed to ${isEditing ? 'update' : 'create'} ${entity}.`);
    }

    setEditing(null);
    await loadAcademics();
    setMessage(`${entity.charAt(0).toUpperCase() + entity.slice(1)} ${isEditing ? 'updated' : 'created'} successfully.`);
  };

  const deleteEntity = async (entity: EntityType, id: string) => {
    const response = await fetch(`/api/admin/academics?entity=${entity}&id=${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || `Failed to delete ${entity}.`);
    }

    await loadAcademics();
    setMessage(`${entity.charAt(0).toUpperCase() + entity.slice(1)} deleted successfully.`);
  };

  const startEditing = (entity: EntityType, item: Semester | Section | Subject) => {
    setEditing({ entity, id: item.id });

    if (entity === 'semester') {
      const semester = item as Semester;
      setSemesterForm({
        name: semester.name,
        start_date: semester.start_date,
        end_date: semester.end_date,
        is_active: semester.is_active,
      });
      return;
    }

    if (entity === 'section') {
      const section = item as Section;
      setSectionForm({
        name: section.name,
        semester_id: section.semester_id,
        capacity: String(section.capacity),
      });
      return;
    }

    const subject = item as Subject;
    setSubjectForm({
      name: subject.name,
      code: subject.code,
      semester_id: subject.semester_id,
      credits: String(subject.credits),
    });
  };

  const resetForm = (entity: EntityType) => {
    if (entity === 'semester') {
      setSemesterForm(initialSemesterForm);
    } else if (entity === 'section') {
      setSectionForm(initialSectionForm);
    } else {
      setSubjectForm(initialSubjectForm);
    }

    if (editing?.entity === entity) {
      setEditing(null);
    }
  };

  return (
    <DashboardLayout userType="admin">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">Academic Structure</h1>
          <p className="mt-1 text-sm text-gray-500">Manage live semesters, sections, and subjects stored in Supabase.</p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6 space-y-6">
          {message && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-800">
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-lg bg-white p-5 shadow">
              <div className="text-sm text-gray-500">Semesters</div>
              <div className="mt-2 text-2xl font-semibold text-gray-900">{semesters.length}</div>
            </div>
            <div className="rounded-lg bg-white p-5 shadow">
              <div className="text-sm text-gray-500">Active Semesters</div>
              <div className="mt-2 text-2xl font-semibold text-gray-900">{activeSemesterCount}</div>
            </div>
            <div className="rounded-lg bg-white p-5 shadow">
              <div className="text-sm text-gray-500">Sections</div>
              <div className="mt-2 text-2xl font-semibold text-gray-900">{sections.length}</div>
            </div>
            <div className="rounded-lg bg-white p-5 shadow">
              <div className="text-sm text-gray-500">Subjects</div>
              <div className="mt-2 text-2xl font-semibold text-gray-900">{subjects.length}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold text-gray-900">Semesters</h2>
              <form
                className="mt-4 space-y-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void submitEntity('semester', semesterForm).catch((error) => setMessage(error.message));
                }}
              >
                <input
                  value={semesterForm.name}
                  onChange={(event) => setSemesterForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="Semester name"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black"
                />
                <input
                  type="date"
                  value={semesterForm.start_date}
                  onChange={(event) => setSemesterForm((current) => ({ ...current, start_date: event.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black"
                />
                <input
                  type="date"
                  value={semesterForm.end_date}
                  onChange={(event) => setSemesterForm((current) => ({ ...current, end_date: event.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black"
                />
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={semesterForm.is_active}
                    onChange={(event) => setSemesterForm((current) => ({ ...current, is_active: event.target.checked }))}
                  />
                  Active semester
                </label>
                <div className="flex gap-2">
                  <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                    {editing?.entity === 'semester' ? 'Update' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetForm('semester')}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Reset
                  </button>
                </div>
              </form>

              <div className="mt-6 space-y-3">
                {loading ? (
                  <div className="text-sm text-gray-500">Loading semesters...</div>
                ) : semesters.length ? (
                  semesters.map((semester) => (
                    <div key={semester.id} className="rounded-lg border border-gray-200 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-medium text-gray-900">{semester.name}</div>
                          <div className="text-xs text-gray-500">
                            {semester.start_date} to {semester.end_date}
                          </div>
                        </div>
                        <span className={`rounded-full px-2 py-1 text-xs font-medium ${semester.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                          {semester.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="mt-3 flex gap-3 text-sm">
                        <button className="text-blue-600 hover:text-blue-800" onClick={() => startEditing('semester', semester)}>
                          Edit
                        </button>
                        <button
                          className="text-red-600 hover:text-red-800"
                          onClick={() => void deleteEntity('semester', semester.id).catch((error) => setMessage(error.message))}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">No semesters created yet.</div>
                )}
              </div>
            </div>

            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold text-gray-900">Sections</h2>
              <form
                className="mt-4 space-y-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void submitEntity('section', { ...sectionForm, capacity: Number(sectionForm.capacity) }).catch((error) =>
                    setMessage(error.message)
                  );
                }}
              >
                <input
                  value={sectionForm.name}
                  onChange={(event) => setSectionForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="Section name"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black"
                />
                <select
                  value={sectionForm.semester_id}
                  onChange={(event) => setSectionForm((current) => ({ ...current, semester_id: event.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black bg-white"
                >
                  <option value="">Select semester</option>
                  {semesters.map((semester) => (
                    <option key={semester.id} value={semester.id}>
                      {semester.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={sectionForm.capacity}
                  onChange={(event) => setSectionForm((current) => ({ ...current, capacity: event.target.value }))}
                  placeholder="Capacity"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black"
                />
                <div className="flex gap-2">
                  <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                    {editing?.entity === 'section' ? 'Update' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetForm('section')}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Reset
                  </button>
                </div>
              </form>

              <div className="mt-6 space-y-3">
                {loading ? (
                  <div className="text-sm text-gray-500">Loading sections...</div>
                ) : sections.length ? (
                  sections.map((section) => (
                    <div key={section.id} className="rounded-lg border border-gray-200 p-3">
                      <div className="font-medium text-gray-900">{section.name}</div>
                      <div className="text-xs text-gray-500">{getSemesterName(section.semesters)}</div>
                      <div className="mt-1 text-xs text-gray-500">Capacity: {section.capacity}</div>
                      <div className="mt-3 flex gap-3 text-sm">
                        <button className="text-blue-600 hover:text-blue-800" onClick={() => startEditing('section', section)}>
                          Edit
                        </button>
                        <button
                          className="text-red-600 hover:text-red-800"
                          onClick={() => void deleteEntity('section', section.id).catch((error) => setMessage(error.message))}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">No sections created yet.</div>
                )}
              </div>
            </div>

            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold text-gray-900">Subjects</h2>
              <form
                className="mt-4 space-y-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void submitEntity('subject', { ...subjectForm, credits: Number(subjectForm.credits) }).catch((error) =>
                    setMessage(error.message)
                  );
                }}
              >
                <input
                  value={subjectForm.name}
                  onChange={(event) => setSubjectForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="Subject name"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black"
                />
                <input
                  value={subjectForm.code}
                  onChange={(event) => setSubjectForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))}
                  placeholder="Subject code"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black"
                />
                <select
                  value={subjectForm.semester_id}
                  onChange={(event) => setSubjectForm((current) => ({ ...current, semester_id: event.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black bg-white"
                >
                  <option value="">Select semester</option>
                  {semesters.map((semester) => (
                    <option key={semester.id} value={semester.id}>
                      {semester.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={subjectForm.credits}
                  onChange={(event) => setSubjectForm((current) => ({ ...current, credits: event.target.value }))}
                  placeholder="Credits"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black"
                />
                <div className="flex gap-2">
                  <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                    {editing?.entity === 'subject' ? 'Update' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetForm('subject')}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Reset
                  </button>
                </div>
              </form>

              <div className="mt-6 space-y-3">
                {loading ? (
                  <div className="text-sm text-gray-500">Loading subjects...</div>
                ) : subjects.length ? (
                  subjects.map((subject) => (
                    <div key={subject.id} className="rounded-lg border border-gray-200 p-3">
                      <div className="font-medium text-gray-900">
                        {subject.name} <span className="text-xs text-gray-500">({subject.code})</span>
                      </div>
                      <div className="text-xs text-gray-500">{getSemesterName(subject.semesters)}</div>
                      <div className="mt-1 text-xs text-gray-500">Credits: {subject.credits}</div>
                      <div className="mt-3 flex gap-3 text-sm">
                        <button className="text-blue-600 hover:text-blue-800" onClick={() => startEditing('subject', subject)}>
                          Edit
                        </button>
                        <button
                          className="text-red-600 hover:text-red-800"
                          onClick={() => void deleteEntity('subject', subject.id).catch((error) => setMessage(error.message))}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">No subjects created yet.</div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold text-gray-900">Semester Timeline</h2>
            <p className="mt-1 text-sm text-gray-500">Live academic calendar generated from your real semester dates.</p>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {semesters.length ? (
                semesters.map((semester) => (
                  <div key={semester.id} className="rounded-lg border border-gray-200 p-4">
                    <div className="text-sm font-medium text-gray-900">{semester.name}</div>
                    <div className="mt-1 text-xs text-gray-500">Starts: {new Date(semester.start_date).toLocaleDateString()}</div>
                    <div className="text-xs text-gray-500">Ends: {new Date(semester.end_date).toLocaleDateString()}</div>
                    <div className="mt-3 text-xs font-medium text-blue-700">
                      {semester.is_active ? 'Currently active' : 'Stored in archive'}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-gray-500">Semester dates will appear here once you add them.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
