// Attendance Service for handling real-time attendance and export functionality
import { supabase } from '@/lib/supabaseClient';
import * as XLSX from 'xlsx';

export interface AttendanceRecord {
  id: string;
  student_id: string;
  student_name: string;
  subject_id: string;
  subject_name: string;
  section_id: string;
  section_name: string;
  date: string;
  time: string;
  status: 'present' | 'absent' | 'late';
  qr_code_id: string;
  created_at: string;
}

export interface ExportOptions {
  format: 'xlsx' | 'csv';
  dateRange?: { start: string; end: string };
  subjectId?: string;
  sectionId?: string;
}

interface QrCodeRow {
  id: string;
  payload: string | null;
}

interface QrPayload {
  subjectId?: string;
  subjectName?: string;
  sectionId?: string;
  sectionName?: string;
}

/**
 * Fetch real-time attendance records for teacher dashboard
 */
export async function fetchAttendanceRecords(teacherId?: string): Promise<AttendanceRecord[]> {
  try {
    // Build base query for attendance records
    let query = supabase
      .from('attendance_records')
      .select(`
        id,
        student_id,
        date,
        status,
        qr_code_id,
        created_at,
        users:student_id (id, name)
      `)
      .order('created_at', { ascending: false })
      .limit(100);

    // If teacherId is provided, filter by teacher's QR codes
    if (teacherId) {
      const { data: qrCodes, error: qrError } = await supabase
        .from('qr_codes')
        .select('id')
        .eq('teacher_id', teacherId);
      
      if (qrError) {
        console.error('[attendanceService] Error fetching teacher QR codes:', qrError.message);
        return [];
      }
      
      const qrCodeIds = qrCodes?.map(qr => qr.id) || [];
      if (qrCodeIds.length === 0) {
        return [];
      }
      query = query.in('qr_code_id', qrCodeIds);
    }

    const { data, error } = await query;

    if (error) {
      console.error('[attendanceService] Error fetching attendance records:', error.message);
      return [];
    }

    if (!data || data.length === 0) return [];

    // Batch fetch QR code details to avoid N+1 queries
    const qrCodeIds = [...new Set(data.map(record => record.qr_code_id).filter(Boolean))];
    const { data: qrCodesDetails, error: qrDetailsError } = await supabase
      .from('qr_codes')
      .select('id, payload')
      .in('id', qrCodeIds);

    if (qrDetailsError) {
      console.error('[attendanceService] Error fetching QR details:', qrDetailsError.message);
    }

    const qrCodeMap: Record<string, QrCodeRow> = {};
    if (qrCodesDetails) {
      qrCodesDetails.forEach(qr => {
        qrCodeMap[qr.id] = qr;
      });
    }

    // Process and enrich the data
    return data.map((record: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
      let subjectInfo = {
        subjectId: 'N/A',
        sectionId: 'N/A',
        subjectName: 'General Class',
        sectionName: 'Unknown Section',
      };

      try {
        const qrCodeDetails = qrCodeMap[record.qr_code_id];
        if (qrCodeDetails?.payload) {
          const payload = JSON.parse(qrCodeDetails.payload) as QrPayload;
          subjectInfo = {
            subjectId: payload.subjectId || 'N/A',
            subjectName: payload.subjectName || payload.subjectId || 'General Class',
            sectionId: payload.sectionId || 'N/A',
            sectionName: payload.sectionName || payload.sectionId || 'Unknown Section'
          };
        }
      } catch (err) {
        console.warn('[attendanceService] QR payload parse error:', err);
      }

      // Handle polymorphic user structure from Supabase join
      const student = Array.isArray(record.users) ? record.users[0] : record.users;

      return {
        id: record.id,
        student_id: record.student_id,
        student_name: student?.name || 'Unknown Student',
        subject_id: subjectInfo.subjectId,
        subject_name: subjectInfo.subjectName,
        section_id: subjectInfo.sectionId,
        section_name: subjectInfo.sectionName,
        date: record.date,
        time: new Date(record.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: record.status as AttendanceRecord['status'],
        qr_code_id: record.qr_code_id,
        created_at: record.created_at
      };
    });
  } catch (err) {
    console.error('[attendanceService] Unexpected error in fetchAttendanceRecords:', err);
    return [];
  }
}

/**
 * Export attendance data to Excel/CSV
 */
export async function exportAttendanceData(
  records: AttendanceRecord[], 
  options: ExportOptions
): Promise<void> {
  try {
    if (records.length === 0) {
      throw new Error('No records to export');
    }

    const exportData = records.map(record => ({
      'Student ID': record.student_id,
      'Student Name': record.student_name,
      'Subject': record.subject_name,
      'Section': record.section_name,
      'Date': record.date,
      'Time': record.time,
      'Status': record.status,
      'Recorded At': new Date(record.created_at).toLocaleString()
    }));

    if (options.format === 'xlsx') {
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Attendance Records');
      const filename = `attendance_export_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(wb, filename);
    } else {
      const ws = XLSX.utils.json_to_sheet(exportData);
      const csv = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `attendance_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  } catch (err) {
    console.error('[attendanceService] Export failed:', err);
    throw new Error('Failed to export attendance data. Please try again.');
  }
}

/**
 * Get attendance statistics
 */
export async function getAttendanceStats(teacherId?: string) {
  try {
    const records = await fetchAttendanceRecords(teacherId);
    
    const total = records.length;
    const present = records.filter(r => r.status === 'present').length;
    const late = records.filter(r => r.status === 'late').length;
    const absent = records.filter(r => r.status === 'absent').length;
    
    return {
      total,
      present,
      late,
      absent,
      attendanceRate: total > 0 ? Math.round((present + late) / total * 100) : 0
    };
  } catch (err) {
    console.error('[attendanceService] Stats calculation failed:', err);
    return {
      total: 0,
      present: 0,
      late: 0,
      absent: 0,
      attendanceRate: 0
    };
  }
}

/**
 * Subscribe to real-time attendance updates
 */
export function subscribeToAttendanceUpdates(
  teacherId: string,
  callback: (records: AttendanceRecord[]) => void
) {
  try {
    const subscription = supabase
      .channel('attendance-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'attendance_records'
        },
        async () => {
          const records = await fetchAttendanceRecords(teacherId);
          callback(records);
        }
      )
      .subscribe();

    return subscription;
  } catch (err) {
    console.error('[attendanceService] Subscription failed:', err);
    return null;
  }
}
