import { mobileApiFetch } from './mobileApi';

export interface MobileTeacher {
  id: string;
  name: string;
  email: string;
  employee_id?: string | null;
  department?: string | null;
  phone?: string | null;
  created_at?: string;
}

export interface AcademicSemester {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
}

export interface AcademicSection {
  id: string;
  name: string;
  semester_id: string;
  capacity: number;
  created_at: string;
  semesters?: { name: string } | { name: string }[] | null;
}

export interface AcademicSubject {
  id: string;
  name: string;
  code: string;
  semester_id: string;
  credits: number;
  created_at: string;
  semesters?: { name: string } | { name: string }[] | null;
}

export async function getTeachers() {
  const data = (await mobileApiFetch('/api/admin/teachers')) as { teachers?: MobileTeacher[] };
  return data.teachers ?? [];
}

export async function createTeacher(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  employeeId: string;
  department: string;
}) {
  return mobileApiFetch('/api/admin/teachers', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function getAcademics() {
  const data = (await mobileApiFetch('/api/admin/academics')) as {
    semesters?: AcademicSemester[];
    sections?: AcademicSection[];
    subjects?: AcademicSubject[];
  };

  return {
    semesters: data.semesters ?? [],
    sections: data.sections ?? [],
    subjects: data.subjects ?? [],
  };
}

export async function createAcademicRecord(entity: 'semester' | 'section' | 'subject', payload: Record<string, unknown>) {
  return mobileApiFetch('/api/admin/academics', {
    method: 'POST',
    body: JSON.stringify({ entity, ...payload }),
  });
}

export async function updateAcademicRecord(
  entity: 'semester' | 'section' | 'subject',
  id: string,
  payload: Record<string, unknown>
) {
  return mobileApiFetch('/api/admin/academics', {
    method: 'PATCH',
    body: JSON.stringify({ entity, id, ...payload }),
  });
}

export async function deleteAcademicRecord(entity: 'semester' | 'section' | 'subject', id: string) {
  return mobileApiFetch(`/api/admin/academics?entity=${entity}&id=${id}`, {
    method: 'DELETE',
  });
}
