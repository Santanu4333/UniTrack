// User Roles
export type UserRole = 'admin' | 'teacher' | 'student';

// User Entity
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

// Admin Entity
export interface Admin extends User {
  role: 'admin';
}

// Teacher Entity
export interface Teacher extends User {
  role: 'teacher';
  employee_id?: string;
  qualification?: string;
}

// Student Entity
export interface Student extends User {
  role: 'student';
  studentId: string;
  semester: string;
  section: string;
}

// Semester Entity
export interface Semester {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
}

// Section Entity
export interface Section {
  id: string;
  name: string;
  semesterId: string;
  capacity: number;
}

// Subject Entity
export interface Subject {
  id: string;
  name: string;
  code: string;
  semesterId: string;
  credits: number;
}

// Time Slot Entity
export interface TimeSlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  subjectId: string;
  sectionId: string;
  teacherId: string;
}

// Attendance Record Entity
export interface AttendanceRecord {
  id: string;
  studentId: string;
  timeSlotId: string;
  date: Date;
  status: 'present' | 'absent' | 'late';
  qrCodeId: string;
}

// QR Code Entity
export interface QRCode {
  id: string;
  timeSlotId: string;
  teacherId: string;
  payload: string;
  createdAt: Date;
  expiresAt: Date;
}