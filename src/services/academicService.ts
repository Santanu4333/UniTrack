import { supabase } from '@/lib/supabaseClient';

export interface Subject {
  id: string;
  name: string;
  code: string;
  semester_id: string;
  credits: number;
}

export interface Semester {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface Section {
  id: string;
  name: string;
  semester_id: string;
  capacity: number;
}

/**
 * Utility to fetch lists from Supabase with standardized error handling
 */
async function fetchList<T>(
  tableName: string, 
  query: any // eslint-disable-line @typescript-eslint/no-explicit-any
): Promise<T[]> {
  try {
    const { data, error } = await query;

    if (error) {
      console.error(`[academicService] Error fetching from ${tableName}:`, error.message);
      throw new Error(`Failed to load ${tableName}`);
    }

    return data ?? [];
  } catch (err) {
    console.error(`[academicService] Unexpected error in fetchList(${tableName}):`, err);
    return [];
  }
}

export async function fetchSubjects(): Promise<Subject[]> {
  return fetchList<Subject>(
    'subjects',
    supabase.from('subjects').select('id, name, code, semester_id, credits').order('name', { ascending: true })
  );
}

export async function fetchSemesters(): Promise<Semester[]> {
  return fetchList<Semester>(
    'semesters',
    supabase
      .from('semesters')
      .select('id, name, start_date, end_date, is_active')
      .order('start_date', { ascending: true })
  );
}

export async function fetchSections(): Promise<Section[]> {
  return fetchList<Section>(
    'sections',
    supabase.from('sections').select('id, name, semester_id, capacity').order('name', { ascending: true })
  );
}

export async function fetchSectionsBySemester(semesterId: string): Promise<Section[]> {
  if (!semesterId) {
    return fetchSections();
  }

  return fetchList<Section>(
    'sections',
    supabase
      .from('sections')
      .select('id, name, semester_id, capacity')
      .eq('semester_id', semesterId)
      .order('name', { ascending: true })
  );
}

export async function fetchSubjectsBySemester(semesterId: string): Promise<Subject[]> {
  if (!semesterId) {
    return fetchSubjects();
  }

  return fetchList<Subject>(
    'subjects',
    supabase
      .from('subjects')
      .select('id, name, code, semester_id, credits')
      .eq('semester_id', semesterId)
      .order('name', { ascending: true })
  );
}
